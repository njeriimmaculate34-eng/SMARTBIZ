import base64
import json
import logging
import re
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime
from decimal import Decimal, InvalidOperation

from django.conf import settings
from django.core.cache import cache
from django.db import transaction
from django.http import JsonResponse
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import ValidationError

from .models import Customer, Expense, MpesaPayment, Product, Sale, Supplier
from .serializers import (
    CustomerSerializer,
    ExpenseSerializer,
    ProductSerializer,
    SaleSerializer,
    SupplierSerializer,
)

logger = logging.getLogger(__name__)
DARAJA_SANDBOX_BASE_URL = 'https://sandbox.safaricom.co.ke'


class ProductListCreateAPIView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by('id')
    serializer_class = ProductSerializer


class CustomerListCreateAPIView(generics.ListCreateAPIView):
    queryset = Customer.objects.all().order_by('id')
    serializer_class = CustomerSerializer


class SupplierListCreateAPIView(generics.ListCreateAPIView):
    queryset = Supplier.objects.all().order_by('id')
    serializer_class = SupplierSerializer


class SaleListCreateAPIView(generics.ListCreateAPIView):
    queryset = Sale.objects.select_related('product').all().order_by('-date', '-id')
    serializer_class = SaleSerializer

    def perform_create(self, serializer):
        with transaction.atomic():
            product_id = serializer.validated_data['product'].pk
            product = Product.objects.select_for_update().get(pk=product_id)
            quantity = serializer.validated_data['quantity']
            if quantity <= 0:
                raise ValidationError({'quantity': 'Quantity must be greater than zero.'})
            if quantity > product.quantity:
                raise ValidationError({'quantity': f'Insufficient stock. Available quantity: {product.quantity}.'})

            unit_price = product.selling_price
            total_amount = unit_price * quantity
            serializer.save(product=product, unit_price=unit_price, total_amount=total_amount)

            product.quantity -= quantity
            product.save(update_fields=['quantity'])


class ExpenseListCreateAPIView(generics.ListCreateAPIView):
    queryset = Expense.objects.all().order_by('-date', '-id')
    serializer_class = ExpenseSerializer


def _daraja_json_request(url, method='GET', headers=None, body=None, timeout=25):
    """Send a JSON request to the Daraja sandbox using the Python standard library."""
    request_body = json.dumps(body).encode('utf-8') if body is not None else None
    request = urllib.request.Request(
        url,
        data=request_body,
        headers=headers or {},
        method=method,
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read().decode('utf-8')
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode('utf-8', errors='replace')
        try:
            details = json.loads(raw)
        except json.JSONDecodeError:
            details = {'error': raw or f'Daraja returned HTTP {exc.code}.'}
        raise RuntimeError(details.get('errorMessage') or details.get('error') or details.get('ResponseDescription') or f'Daraja returned HTTP {exc.code}.') from exc
    except urllib.error.URLError as exc:
        raise RuntimeError('Could not connect to Safaricom Daraja Sandbox. Check the internet connection and try again.') from exc
    except TimeoutError as exc:
        raise RuntimeError('The Daraja Sandbox request timed out. Please check the payment status before retrying.') from exc


def _get_daraja_access_token():
    consumer_key = getattr(settings, 'MPESA_CONSUMER_KEY', '')
    consumer_secret = getattr(settings, 'MPESA_CONSUMER_SECRET', '')
    if not consumer_key or not consumer_secret:
        raise RuntimeError('M-Pesa Sandbox credentials are not configured. Add MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET to backend/.env.')

    cached_token = cache.get('smartbiz_daraja_sandbox_access_token')
    if cached_token:
        return cached_token

    credentials = f'{consumer_key}:{consumer_secret}'.encode('utf-8')
    basic_auth = base64.b64encode(credentials).decode('ascii')
    token_url = f'{DARAJA_SANDBOX_BASE_URL}/oauth/v1/generate?grant_type=client_credentials'
    response = _daraja_json_request(
        token_url,
        method='GET',
        headers={'Authorization': f'Basic {basic_auth}', 'Accept': 'application/json'},
    )
    access_token = response.get('access_token')
    if not access_token:
        raise RuntimeError('Daraja did not return an access token. Check the sandbox credentials.')
    try:
        expires_in = int(response.get('expires_in', 3600))
    except (TypeError, ValueError):
        expires_in = 3600
    cache.set('smartbiz_daraja_sandbox_access_token', access_token, timeout=max(60, expires_in - 60))
    return access_token


def _validate_callback_url(callback_url):
    parsed = urllib.parse.urlparse(callback_url or '')
    if parsed.scheme != 'https' or not parsed.netloc:
        raise RuntimeError('Set MPESA_CALLBACK_URL to a public HTTPS callback URL ending in /api/mpesa/callback/. A localhost URL cannot receive Daraja callbacks.')
    if parsed.hostname in {'localhost', '127.0.0.1', '::1'}:
        raise RuntimeError('The M-Pesa callback URL must be public HTTPS, not localhost.')
    return callback_url


class MpesaStkPushAPIView(APIView):
    """Initiate an STK Push against Safaricom's sandbox only (never production)."""
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        raw_phone = str(request.data.get('phone_number', '')).strip()
        phone = re.sub(r'[+\s-]', '', raw_phone)
        if phone.startswith('0'):
            phone = f'254{phone[1:]}'
        if not re.fullmatch(r'254[17]\d{8}', phone):
            return Response({'error': 'Enter a valid Kenyan mobile number, for example 0712345678.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            amount = Decimal(str(request.data.get('amount', '')))
        except (InvalidOperation, TypeError):
            return Response({'error': 'Enter a valid whole-number amount.'}, status=status.HTTP_400_BAD_REQUEST)
        if amount < 1 or amount != amount.to_integral_value():
            return Response({'error': 'Amount must be a whole number of at least KSh 1.'}, status=status.HTTP_400_BAD_REQUEST)

        account_reference = str(request.data.get('account_reference', 'SMARTBIZ')).strip() or 'SMARTBIZ'
        transaction_desc = str(request.data.get('transaction_desc', 'SMARTBIZ payment')).strip() or 'SMARTBIZ payment'
        if len(account_reference) > 12:
            return Response({'error': 'Account reference must not exceed 12 characters.'}, status=status.HTTP_400_BAD_REQUEST)
        if len(transaction_desc) > 13:
            return Response({'error': 'Transaction description must not exceed 13 characters.'}, status=status.HTTP_400_BAD_REQUEST)

        callback_url = getattr(settings, 'MPESA_CALLBACK_URL', '')
        try:
            _validate_callback_url(callback_url)
            shortcode = str(getattr(settings, 'MPESA_SHORTCODE', '174379')).strip()
            passkey = getattr(settings, 'MPESA_PASSKEY', '')
            if not passkey:
                raise RuntimeError('M-Pesa Sandbox passkey is not configured. Add MPESA_PASSKEY to backend/.env.')
            access_token = _get_daraja_access_token()
        except RuntimeError as exc:
            return Response({'error': str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        timestamp = timezone.localtime(timezone.now()).strftime('%Y%m%d%H%M%S')
        password = base64.b64encode(f'{shortcode}{passkey}{timestamp}'.encode('utf-8')).decode('ascii')
        payment = MpesaPayment.objects.create(
            phone_number=phone,
            amount=amount,
            account_reference=account_reference,
            transaction_desc=transaction_desc,
            status=MpesaPayment.Status.PENDING,
            result_description='STK Push request is being submitted to Daraja Sandbox.',
        )
        payload = {
            'BusinessShortCode': shortcode,
            'Password': password,
            'Timestamp': timestamp,
            'TransactionType': 'CustomerPayBillOnline',
            'Amount': int(amount),
            'PartyA': phone,
            'PartyB': shortcode,
            'PhoneNumber': phone,
            'CallBackURL': callback_url,
            'AccountReference': account_reference,
            'TransactionDesc': transaction_desc,
        }
        try:
            daraja_response = _daraja_json_request(
                f'{DARAJA_SANDBOX_BASE_URL}/mpesa/stkpush/v1/processrequest',
                method='POST',
                headers={'Authorization': f'Bearer {access_token}', 'Content-Type': 'application/json'},
                body=payload,
            )
            checkout_id = daraja_response.get('CheckoutRequestID')
            merchant_id = daraja_response.get('MerchantRequestID')
            response_code = str(daraja_response.get('ResponseCode', ''))
            payment.merchant_request_id = merchant_id or ''
            payment.checkout_request_id = checkout_id or None
            payment.result_code = response_code
            payment.result_description = daraja_response.get('ResponseDescription') or daraja_response.get('CustomerMessage') or ''
            if response_code != '0' or not checkout_id:
                payment.status = MpesaPayment.Status.FAILED
                payment.result_description = daraja_response.get('errorMessage') or payment.result_description or 'Daraja did not accept the STK Push request.'
                payment.save()
                return Response({'error': payment.result_description, **daraja_response}, status=status.HTTP_502_BAD_GATEWAY)
            payment.save()
            return Response({**daraja_response, 'status': payment.status, 'payment_id': payment.pk}, status=status.HTTP_201_CREATED)
        except RuntimeError as exc:
            payment.status = MpesaPayment.Status.FAILED
            payment.result_description = str(exc)
            payment.save(update_fields=['status', 'result_description', 'updated_at'])
            return Response({'error': str(exc), 'status': payment.status}, status=status.HTTP_502_BAD_GATEWAY)


@method_decorator(csrf_exempt, name='dispatch')
class MpesaCallbackAPIView(APIView):
    """Receive the final asynchronous result sent by Daraja to the configured callback URL."""
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        body = request.data.get('Body', {}) if isinstance(request.data, dict) else {}
        callback = body.get('stkCallback', {}) if isinstance(body, dict) else {}
        checkout_id = callback.get('CheckoutRequestID')
        if not checkout_id:
            return Response({'ResultCode': 1, 'ResultDesc': 'Missing CheckoutRequestID.'}, status=status.HTTP_400_BAD_REQUEST)

        payment = MpesaPayment.objects.filter(checkout_request_id=checkout_id).first()
        if payment is None:
            logger.warning('Received an M-Pesa callback for an unknown CheckoutRequestID.')
            # Acknowledge unknown callbacks so the callback endpoint does not disclose internal records.
            return Response({'ResultCode': 0, 'ResultDesc': 'Callback received.'}, status=status.HTTP_200_OK)

        result_code = str(callback.get('ResultCode', ''))
        result_description = str(callback.get('ResultDesc', ''))
        metadata = callback.get('CallbackMetadata', {}) or {}
        items = metadata.get('Item', []) if isinstance(metadata, dict) else []
        values = {item.get('Name'): item.get('Value') for item in items if isinstance(item, dict) and item.get('Name')}

        payment.result_code = result_code
        payment.result_description = result_description
        payment.callback_payload = request.data
        payment.status = MpesaPayment.Status.SUCCESS if result_code == '0' else MpesaPayment.Status.FAILED
        payment.mpesa_receipt_number = str(values.get('MpesaReceiptNumber', '') or '')
        payment.transaction_date = str(values.get('TransactionDate', '') or '')
        payment.save()
        return Response({'ResultCode': 0, 'ResultDesc': 'Callback received.'}, status=status.HTTP_200_OK)


class MpesaPaymentStatusAPIView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request, checkout_request_id):
        payment = MpesaPayment.objects.filter(checkout_request_id=checkout_request_id).first()
        if payment is None:
            return Response({'error': 'Payment request was not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response({
            'checkout_request_id': payment.checkout_request_id,
            'status': payment.status,
            'result_code': payment.result_code,
            'result_description': payment.result_description,
            'mpesa_receipt_number': payment.mpesa_receipt_number,
            'amount': str(payment.amount),
            'phone_number': payment.phone_number,
            'created_at': payment.created_at.isoformat(),
        })
