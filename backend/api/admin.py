from django.contrib import admin
from .models import Customer, Expense, MpesaPayment, Product, Sale, Supplier


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'buying_price', 'selling_price', 'quantity')
    search_fields = ('name', 'category')
    list_filter = ('category',)


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'email', 'location')
    search_fields = ('name', 'phone', 'email')


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ('name', 'company', 'phone', 'email')
    search_fields = ('name', 'company', 'phone')


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ('product', 'quantity', 'unit_price', 'total_amount', 'customer', 'date')
    list_filter = ('date',)
    date_hierarchy = 'date'


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'amount', 'date')
    list_filter = ('category', 'date')
    search_fields = ('name', 'description')


@admin.register(MpesaPayment)
class MpesaPaymentAdmin(admin.ModelAdmin):
    list_display = ('phone_number', 'amount', 'status', 'mpesa_receipt_number', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('phone_number', 'checkout_request_id', 'mpesa_receipt_number')
    readonly_fields = ('callback_payload', 'created_at', 'updated_at')
