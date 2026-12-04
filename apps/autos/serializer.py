from rest_framework import serializers
from .models import Auto


class SerializerAuto(serializers.ModelSerializer):
    class Meta:
        model = Auto
        fields = '__all__'