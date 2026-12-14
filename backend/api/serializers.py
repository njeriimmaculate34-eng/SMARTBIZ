from rest_framework import serializers
from .models import Customer, Expense, Product, Sale, Supplier


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'

    def validate(self, attrs):
        buying_price = attrs.get('buying_price')
        selling_price = attrs.get('selling_price')
        quantity = attrs.get('quantity')
        if buying_price is not None and buying_price < 0:
            raise serializers.ValidationError({'buying_price': 'Buying price cannot be negative.'})
        if selling_price is not None and selling_price < 0:
            raise serializers.ValidationError({'selling_price': 'Selling price cannot be negative.'})
        if quantity is not None and quantity < 0:
            raise serializers.ValidationError({'quantity': 'Quantity cannot be negative.'})
        return attrs


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = '__all__'


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = '__all__'


class SaleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sale
        fields = '__all__'
        read_only_fields = ('unit_price', 'total_amount')

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError('Quantity must be greater than zero.')
        return value


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = '__all__'

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('Expense amount must be greater than zero.')
        return value
