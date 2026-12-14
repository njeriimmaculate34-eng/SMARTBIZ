from django.urls import path
from .views import (
    CustomerListCreateAPIView,
    ExpenseListCreateAPIView,
    MpesaCallbackAPIView,
    MpesaPaymentStatusAPIView,
    MpesaStkPushAPIView,
    ProductListCreateAPIView,
    SaleListCreateAPIView,
    SupplierListCreateAPIView,
)

urlpatterns = [
    path('products/', ProductListCreateAPIView.as_view(), name='product-list-create'),
    path('customers/', CustomerListCreateAPIView.as_view(), name='customer-list-create'),
    path('suppliers/', SupplierListCreateAPIView.as_view(), name='supplier-list-create'),
    path('sales/', SaleListCreateAPIView.as_view(), name='sale-list-create'),
    path('expenses/', ExpenseListCreateAPIView.as_view(), name='expense-list-create'),
    path('mpesa/stk-push/', MpesaStkPushAPIView.as_view(), name='mpesa-stk-push'),
    path('mpesa/callback/', MpesaCallbackAPIView.as_view(), name='mpesa-callback'),
    path('mpesa/status/<str:checkout_request_id>/', MpesaPaymentStatusAPIView.as_view(), name='mpesa-payment-status'),
]
