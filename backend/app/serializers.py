from rest_framework import serializers
from .models import login
from django.contrib.auth.hashers import make_password, check_password
from .models import hospital_master,technician_attendance,lab_records

from .models import lab_technician_profile, login

class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = login
        fields = [
            "email",
            "user_name",
            "password",
            "role",
            "session_key",
            "mobile_no",
            "bank_name",
            "account_no",
            "branch_name",
            "ifsc_code",
            "saving_current",
            "gst",
            "created_by",
        ]
        extra_kwargs = {
            "password": {"write_only": True},  # don't return hashed password
        }

class LoginResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = login
        fields = ["user_name", "email", "role"]



class LabTechnicianSerializer(serializers.ModelSerializer):

    login = serializers.PrimaryKeyRelatedField(
        queryset=login.objects.all(),
        required=False,       # FIX
        allow_null=True       # FIX
    )

    class Meta:
        model = lab_technician_profile
        fields = "__all__"


class HospitalSerializer(serializers.ModelSerializer):
    class Meta:
        model = hospital_master
        fields = "__all__"
        extra_kwargs = {
            "bank_name": {"required": False, "allow_null": True, "allow_blank": True},
            "account_no": {"required": False, "allow_null": True, "allow_blank": True},
            "branch_name": {"required": False, "allow_null": True, "allow_blank": True},
            "ifsc_code": {"required": False, "allow_null": True, "allow_blank": True},
            "saving_current": {"required": False, "allow_null": True, "allow_blank": True},
            "gst": {"required": False, "allow_null": True, "allow_blank": True},
            "city": {"required": False, "allow_null": True, "allow_blank": True},
            "location": {"required": False, "allow_null": True, "allow_blank": True},
            "mobile_no": {"required": False, "allow_null": True, "allow_blank": True},
            "email_id": {"required": False, "allow_null": True, "allow_blank": True},
        }


class TechnicianAttendanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = technician_attendance
        fields = [
            "technician_profile_id",
           
            "date",
            "status",
            "remarks",
            "created_by",
            "modified_by",
        ]

# serializers.py
from rest_framework import serializers
from .models import order_deatils

class PatientProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = order_deatils
        fields = "__all__"

from rest_framework import serializers
from .models import order_deatils
import base64

class OrderDetailsSerializer(serializers.ModelSerializer):
    # Optional: Handle binary file as base64 string for API
    history = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = order_deatils
        fields = "__all__"

    def create(self, validated_data):
        # Convert base64 string to binary if history is provided
        history_data = validated_data.pop("history", None)
        if history_data:
            validated_data["history"] = base64.b64decode(history_data)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        history_data = validated_data.pop("history", None)
        if history_data:
            instance.history = base64.b64decode(history_data)
        return super().update(instance, validated_data)


from .models import test_master

class TestMasterSerializer(serializers.ModelSerializer):
    class Meta:
        model = test_master
        fields = "__all__"


class LabRecordSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source="patient_id.patient_name", read_only=True)
    technician_name = serializers.CharField(source="technician_id.technician_name", read_only=True)
    clinician_name = serializers.CharField(source="clinician_id.hospital_name", read_only=True)

    class Meta:
        model = lab_records
        fields = '__all__'

# serializers.py
from rest_framework import serializers
from .models import invoice

class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = invoice
        fields = "__all__"
