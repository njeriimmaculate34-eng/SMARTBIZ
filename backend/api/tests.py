from django.test import override_settings
from unittest.mock import patch
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Expense, MpesaPayment, Product, Sale


class SmartBizApiTests(APITestCase):
    def setUp(self):
        self.product = Product.objects.create(
            name='Test Braids',
            category='Hair',
            buying_price='100.00',
            selling_price='150.00',
            quantity=5,
        )

    def test_products_endpoint_returns_existing_products(self):
        response = self.client.get('/api/products/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data[0]['name'], 'Test Braids')

    def test_sale_saves_and_deducts_stock(self):
        response = self.client.post('/api/sales/', {
            'product': self.product.pk,
            'quantity': 2,
            'customer': 'Walk-in Customer',
            'date': '2026-12-13',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        self.product.refresh_from_db()
        self.assertEqual(self.product.quantity, 3)
        self.assertEqual(str(Sale.objects.get().total_amount), '300.00')

    def test_sale_rejects_more_than_available_stock(self):
        response = self.client.post('/api/sales/', {
            'product': self.product.pk,
            'quantity': 6,
            'customer': 'Walk-in Customer',
            'date': '2026-12-13',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.product.refresh_from_db()
        self.assertEqual(self.product.quantity, 5)
        self.assertEqual(Sale.objects.count(), 0)

    def test_expense_can_be_created_and_listed(self):
        response = self.client.post('/api/expenses/', {
            'name': 'Transport',
            'category': 'Transport',
            'amount': '250.00',
            'date': '2026-12-13',
            'description': 'Delivery expense',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        self.assertEqual(Expense.objects.count(), 1)
        listed = self.client.get('/api/expenses/')
        self.assertEqual(listed.status_code, status.HTTP_200_OK)
        self.assertEqual(listed.data[0]['name'], 'Transport')

    def test_mpesa_stk_push_requires_sandbox_configuration(self):
        with override_settings(
            MPESA_CONSUMER_KEY='',
            MPESA_CONSUMER_SECRET='',
            MPESA_PASSKEY='',
            MPESA_CALLBACK_URL='',
        ):
            response = self.client.post('/api/mpesa/stk-push/', {
                'phone_number': '254712345678',
                'amount': 1,
                'account_reference': 'SMARTBIZ',
                'transaction_desc': 'Demo payment',
            }, format='json')
        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertIn('MPESA_CALLBACK_URL', response.data['error'])

    def test_mpesa_callback_updates_known_payment(self):
        payment = MpesaPayment.objects.create(
            phone_number='254712345678',
            amount='100.00',
            account_reference='SMARTBIZ',
            transaction_desc='Demo payment',
            checkout_request_id='ws_CO_TEST_123',
        )
        response = self.client.post('/api/mpesa/callback/', {
            'Body': {
                'stkCallback': {
                    'CheckoutRequestID': payment.checkout_request_id,
                    'ResultCode': 0,
                    'ResultDesc': 'The service request is processed successfully.',
                    'CallbackMetadata': {
                        'Item': [
                            {'Name': 'Amount', 'Value': 100},
                            {'Name': 'MpesaReceiptNumber', 'Value': 'TEST123'},
                        ]
                    },
                }
            }
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        payment.refresh_from_db()
        self.assertEqual(payment.status, MpesaPayment.Status.SUCCESS)
        self.assertEqual(payment.mpesa_receipt_number, 'TEST123')
    @override_settings(
        MPESA_CONSUMER_KEY='sandbox-key',
        MPESA_CONSUMER_SECRET='sandbox-secret',
        MPESA_PASSKEY='sandbox-passkey',
        MPESA_SHORTCODE='174379',
        MPESA_CALLBACK_URL='https://callback.example.test/api/mpesa/callback/',
    )
    @patch('api.views._get_daraja_access_token', return_value='sandbox-access-token')
    @patch('api.views._daraja_json_request')
    def test_mpesa_stk_push_uses_sandbox_and_returns_pending_request(self, mock_request, _mock_token):
        mock_request.return_value = {
            'ResponseCode': '0',
            'MerchantRequestID': 'merchant-demo',
            'CheckoutRequestID': 'checkout-demo-123',
            'CustomerMessage': 'Success. Request accepted for processing.',
        }
        response = self.client.post('/api/mpesa/stk-push/', {
            'phone_number': '0712345678',
            'amount': 10,
            'account_reference': 'SMARTBIZ',
            'transaction_desc': 'Demo payment',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        self.assertEqual(response.data['status'], MpesaPayment.Status.PENDING)
        self.assertEqual(response.data['CheckoutRequestID'], 'checkout-demo-123')
        called_url = mock_request.call_args.args[0]
        self.assertTrue(called_url.startswith('https://sandbox.safaricom.co.ke/'))
        payment = MpesaPayment.objects.get(checkout_request_id='checkout-demo-123')
        self.assertEqual(payment.phone_number, '254712345678')
