from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework import status
from django.contrib.auth.hashers import check_password
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from .models import login,lab_technician_profile,gps_location,lab_records,hospital_master,technician_attendance,order_deatils
from .serializers import RegisterSerializer,TechnicianAttendanceSerializer, LabTechnicianSerializer,HospitalSerializer
from django.contrib.auth.hashers import make_password, check_password
from django.utils import timezone
from django.shortcuts import render
from rest_framework.pagination import PageNumberPagination
from django.shortcuts import render, redirect
import requests
from .models import lab_technician_profile, gps_location
import random
from bs4 import BeautifulSoup
from django.http import HttpResponse

from datetime import date
# -----------------------------------
# REQUIRED COLUMN MAPPING
# -----------------------------------
import os, re, base64, io, pandas as pd
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.dateparse import parse_datetime

from django.http import JsonResponse
import json

import string
import re

from django.utils import timezone
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.contrib.auth.hashers import make_password
from .models import login, lab_technician_profile
from .serializers import LabTechnicianSerializer
from django.conf import settings
import os
import base64
import pandas as pd
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from rest_framework.decorators import api_view, authentication_classes, permission_classes, parser_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.db.models import Q
import logging
from .models import login

logger = logging.getLogger(__name__)
# --------------------------
#   REGISTER API (AUTO PASSWORD)
# --------------------------

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
import random, string
from .models import login, lab_technician_profile
from .serializers import RegisterSerializer
from django.utils import timezone

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
import random, string
from .models import login, lab_technician_profile
from .serializers import RegisterSerializer

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
import random, string
from .models import login, lab_technician_profile
from .serializers import RegisterSerializer

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
import random, string
from .models import login, lab_technician_profile
from .serializers import RegisterSerializer

@api_view(["GET", "POST"])
@permission_classes([AllowAny])
def register_user(request):

    if request.method == "GET":
        print("🔹 GET request received - rendering register page")
        return render(request, "register.html")

    if request.method == "POST":
        print("🔹 POST request received - processing registration")
        data = request.data.copy()
        print("📌 Incoming data:", data)

        email = data.get("email")
        mobile_no = data.get("mobile_no")
        role = data.get("role")
        print(f"📌 Extracted email: {email}, mobile_no: {mobile_no}, role: {role}")

        if not email:
            print("❌ Email is missing")
            return Response(
                {"message": "Email is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not mobile_no:
            print("❌ Mobile number is missing")
            return Response(
                {"message": "Mobile number is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ---------------------------
        # Use email as username
        # ---------------------------
        data["user_name"] = email
        print(f"🔹 Setting username same as email: {data['user_name']}")

        # ---------------------------
        # Check if email/username already exists
        # ---------------------------
        if login.objects.filter(user_name=email).exists():
            print(f"❌ Username/email '{email}' already exists")
            return Response(
                {"message": f"Username/email '{email}' already exists."},
                status=status.HTTP_400_BAD_REQUEST
            )
        print("✅ Username/email does not exist - continuing")

        # ---------------------------
        # STRONG PASSWORD GENERATOR
        # ---------------------------
        letters_lower = string.ascii_lowercase
        letters_upper = string.ascii_uppercase
        digits = string.digits
        special = "@#$%&*!?"

        password_list = [
            random.choice(letters_lower),
            random.choice(letters_upper),
            random.choice(digits),
            random.choice(special),
        ]
        remaining_chars = letters_lower + letters_upper + digits + special
        password_list += random.choices(remaining_chars, k=6)  # total length 10
        random.shuffle(password_list)
        auto_password = "".join(password_list)
        data["password"] = auto_password
        print(f"🔹 Generated strong password: {auto_password}")

        # ---------------------------
        # SERIALIZER SAVE
        # ---------------------------
        serializer = RegisterSerializer(data=data)
        if serializer.is_valid():
            user = serializer.save()
            print(f"✅ User saved successfully: {user.user_name} ({user.email})")

            # ---------------------------
            # Create lab_technician_profile if role is Employee
            # ---------------------------
            if role == "Employee":
                lab_technician_profile.objects.create(
                    login_id=user,
                  
                    mobile_no=user.mobile_no,
                    email_id=user.email,
                    dtm_created=timezone.now()
                )
                print(f"🔹 Lab technician profile created for {user.user_name}")

            return Response(
                {
                    "message": "User registered successfully",
                    "generated_password": auto_password,
                    "user_name": user.user_name,
                    "email": user.email,
                    "mobile_no": user.mobile_no
                },
                status=status.HTTP_201_CREATED
            )
        else:
            print("❌ Serializer errors:", serializer.errors)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# --------------------------
#   LOGIN API
# --------------------------
@api_view(['GET'])
@permission_classes([AllowAny])
def get_login_by_username(request):
    try:
        logger.info("GET Login API called")

        # Get parameters
        username = request.GET.get('user_name')
        password = request.GET.get('password')

        logger.info(f"Received username: {username}, password: {password}")

        if not username or not password:
            logger.warning("Missing username or password")
            return Response({'error': 'Username and password are required'}, status=400)

        # Database query
        logger.info("Fetching user from database...")
        login_data = login.objects.filter(
            Q(user_name__iexact=username),
            Q(password=password),  # Plain-text comparison
            Q(deleted=0)
        )

        if not login_data.exists():
            logger.warning("Invalid username or password")
            return Response({'error': 'Invalid username or password'}, status=404)

        logger.info("User found, preparing response...")

        # Prepare formatted output
        formatted_login_data = [
            {
                'id': entry.id,
                'email': entry.email,
                'user_name': entry.user_name,
                'password': entry.password,
                'role': entry.role,
            }
            for entry in login_data
        ]

        logger.info("Returning login data")

        return Response(formatted_login_data, status=200)

    except Exception as e:
        logger.error(f"Error occurred in get_login_by_username function: {e}")
        return Response({'error': 'An error occurred'}, status=500)
@api_view(["POST"])
@permission_classes([AllowAny])
def logout_user(request):
    user_name = request.data.get("user_name")

    if not user_name:
        return Response({"error": "Username is required"}, status=400)

    try:
        user = login.objects.get(user_name=user_name, deleted=0)
    except login.DoesNotExist:
        return Response({"error": "Invalid user"}, status=400)

    # If session_key column exists, clear it safely
    if hasattr(user, "session_key"):
        user.session_key = None
        user.save()

    # Flush Django session (safe even if no session exists)
    try:
        request.session.flush()
    except Exception:
        pass

    return Response({"message": "Logout successful"}, status=200)

@api_view(["PUT"])
@authentication_classes([])  
@permission_classes([AllowAny])
def update_user(request, user_id):

    try:
        user = login.objects.get(id=user_id, deleted=0)
    except login.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    for field, value in request.data.items():

        # Skip empty values
        if value in ["", None]:
            continue

        # Update every field including password
        if hasattr(user, field):
            setattr(user, field, value)

    user.save()

    return Response({"message": "User updated successfully"})

@api_view(["DELETE"])
def delete_user(request, user_id):
    try:
        user = login.objects.get(id=user_id, deleted=0)
    except login.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    user.deleted = 1
    user.save()

    return Response({"message": "User deleted successfully"})


@api_view(["GET"])
@authentication_classes([])        # allow without token
@permission_classes([AllowAny])
def get_user(request, user_id):
    try:
        user = login.objects.get(id=user_id, deleted=0)
    except login.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    return Response({
        "id": user.id,
        "email": user.email,
        "user_name": user.user_name,
        "role": user.role,
        "password_stored": user.password,  # hashed password
       
        "created": user.dtm_created,
        "modified": user.dtm_modified
    })

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def get_user_by_username(request, username):
    try:
        user = login.objects.get(user_name=username, deleted=0)
    except login.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    return Response({
        "id": user.id,
        "user_name": user.user_name,
        "email": user.email,
        "role": user.role,
        "created": user.dtm_created,
        "modified": user.dtm_modified
    })

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def get_all_users(request):

    search = request.GET.get("search", "").strip()

    queryset = login.objects.filter(deleted=0)

    # 🔍 Search filter
    if search:
        queryset = queryset.filter(
            Q(user_name__icontains=search) |
            Q(email__icontains=search) |
            Q(role__icontains=search)
        )

    # 🔥 Sort latest created first
    queryset = queryset.order_by("-id")   # OR "-dtm_created"

    # Pagination
    paginator = PageNumberPagination()
    paginator.page_size = int(request.GET.get("page_size", 10))

    page_data = paginator.paginate_queryset(queryset, request)

    result = [
        {
            "id": user.id,
            "email": user.email,
            "user_name": user.user_name,
            "role": user.role,
            "password": user.password,
            "created": user.dtm_created,
            "modified": user.dtm_modified,
        }
        for user in page_data
    ]

    return paginator.get_paginated_response(result)

def generate_random_password(length=8):
    """Generate simple random password"""
    chars = string.ascii_letters + string.digits
    return ''.join(random.choice(chars) for _ in range(length))


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def create_lab_technician(request):
    technician_name = request.data.get("technician_name")
    mobile_no = request.data.get("mobile_no")
    email_id = request.data.get("email_id")

    user_name = request.data.get("user_name")      # optional
    password = request.data.get("password")        # required only if creating login

    if not technician_name or not mobile_no or not email_id:
        return Response({"error": "technician_name, mobile_no, email_id are required"}, status=400)

    login_obj = None

    # CASE A: Use existing login (if user_name provided)
    if user_name:
        try:
            login_obj = login.objects.get(user_name=user_name, deleted=0)
        except login.DoesNotExist:
            return Response({"error": "Login user_name does not exist"}, status=404)

    # CASE B: Create new login
    if login_obj is None:
        auto_username = user_name if user_name else technician_name.lower().replace(" ", "_") + "_" + mobile_no[-4:]
        if login.objects.filter(user_name=auto_username, deleted=0).exists():
            auto_username += str(random.randint(100, 999))

        if not password:
            return Response({"error": "password is required for creating a login"}, status=400)

        login_obj = login.objects.create(
            email=email_id,
            user_name=auto_username,
            password=make_password(password),
            role="employee",
            dtm_created=timezone.now(),
            created_by=request.data.get("created_by", "system")
        )

    # Create Technician Record
    technician_data = request.data.copy()
    technician_data["login_id"] = login_obj.id  # Must match model field name

    serializer = LabTechnicianSerializer(data=technician_data)

    if serializer.is_valid():
        technician = serializer.save(
            dtm_created=timezone.now(),
            created_by=request.data.get("created_by", "system")
        )

        return Response({
            "message": "Technician created successfully",
            "technician_id": technician.id,
            "login_id": login_obj.id,
            "user_name": login_obj.user_name
        }, status=201)

    return Response(serializer.errors, status=400)

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def create_hospital(request):
    image_bytes = None

    if "image" in request.FILES:
        uploaded_file = request.FILES["image"]
        image_bytes = uploaded_file.read()

    serializer = HospitalSerializer(data=request.data)

    if serializer.is_valid():
        hospital = serializer.save(image=image_bytes)  # Save binary here

        return Response({
            "message": "Hospital created successfully",
            "hospital_id": hospital.id
        }, status=201)

    return Response(serializer.errors, status=400)

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def get_all_hospitals(request):

    search = request.GET.get("search", "")
    print("🔍 Search Query:", search)

    queryset = hospital_master.objects.filter(deleted=0)
    print("📌 Total before filter:", queryset.count())

    if search:
        queryset = queryset.filter(
            Q(hospital_name__icontains=search) |
            Q(doctor_name__icontains=search) |
            Q(city__icontains=search) |
            Q(location__icontains=search)
        )
        print("📌 Total after search filter:", queryset.count())

    queryset = queryset.order_by("hospital_name")

    paginator = StandardPagination()
    result_page = paginator.paginate_queryset(queryset, request)

    serializer = HospitalSerializer(result_page, many=True)

    print("📌 Returning records:", len(serializer.data))

    return paginator.get_paginated_response(serializer.data)

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def get_hospital(request, hospital_id):

    try:
        hospital = hospital_master.objects.get(id=hospital_id, deleted=0)
    except hospital_master.DoesNotExist:
        return Response({"error": "Hospital not found"}, status=404)

    serializer = HospitalSerializer(hospital)
    return Response(serializer.data)
@api_view(["PUT"])
@authentication_classes([])
@permission_classes([AllowAny])
def update_hospital(request, hospital_id):
    try:
        hospital = hospital_master.objects.get(id=hospital_id, deleted=0)
    except hospital_master.DoesNotExist:
        return Response({"error": "Hospital not found"}, status=404)

    data = request.data.copy()  # make mutable

    # Handle uploaded image
    if "image" in request.FILES:
        uploaded_file = request.FILES["image"]
        image_bytes = uploaded_file.read()  # convert to bytes for BinaryField
        data["image"] = image_bytes
        print(f"Image uploaded: {uploaded_file.name}, size: {len(image_bytes)} bytes")  # 🔹 print info
    else:
        print("No new image uploaded")  # 🔹 print info

    serializer = HospitalSerializer(hospital, data=data, partial=True)
    if serializer.is_valid():
        hospital_instance = serializer.save(modified_by=data.get("modified_by", "system"))
        # 🔹 verify if image is stored
        if hospital_instance.image:
            print(f"Image stored in DB, size: {len(hospital_instance.image)} bytes")
        else:
            print("No image stored in DB")
        return Response({"message": "Hospital updated successfully"}, status=200)
    
    print("Serializer errors:", serializer.errors)  # 🔹 print errors
    return Response(serializer.errors, status=400)

@api_view(["DELETE"])
@authentication_classes([])
@permission_classes([AllowAny])
def delete_hospital(request, hospital_id):
    try:
        hospital = hospital_master.objects.get(id=hospital_id, deleted=0)
    except hospital_master.DoesNotExist:
        return Response({"error": "Hospital not found"}, status=404)

    hospital.deleted = 1
    hospital.save()

    return Response({"message": "Hospital deleted successfully"})



@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def add_update_attendance(request):

    technician_id = request.data.get("technician_profile_id")
    date = request.data.get("date")    # YYYY-MM-DD

    if not technician_id or not date:
        return Response({"error": "technician_profile_id and date are required"}, status=400)

    # ✔ Check if record exists (UPDATE)
    try:
        attendance = technician_attendance.objects.get(
            technician_profile_id=technician_id,
            date=date
        )
        is_update = True
    except technician_attendance.DoesNotExist:
        attendance = None
        is_update = False

    # ✔ If update → pass instance
    serializer = TechnicianAttendanceSerializer(
        instance=attendance,
        data=request.data,
        partial=True
    )

    if serializer.is_valid():
        saved_record = serializer.save(
            modified_by=request.data.get("modified_by", "system") if is_update else None,
            created_by=request.data.get("created_by", "system") if not is_update else attendance.created_by,
        )

        return Response({
            "message": "Attendance updated successfully" if is_update else "Attendance added successfully",
            "attendance_id": saved_record.id
        })

    return Response(serializer.errors, status=400)


@api_view(["POST"])
@authentication_classes([])       
@permission_classes([AllowAny])
def assign_test_to_technician(request):
    """
    Assign a lab test to a technician and optionally update other fields.
    Mandatory: order_id, technician_id
    Optional: category_of_collection, date, sale_person_name, hospital_id, 
              order_ack_date, sample_dispatch_date, test_code_name, clinician_name, business_type
    """

    # Mandatory fields
    order_id = request.data.get("order_id")
    technician_id = request.data.get("technician_id")

    if not order_id or not technician_id:
        return Response({"error": "order_id and technician_id are required"}, status=400)

    # Validate Technician
    try:
        technician_obj = lab_technician_profile.objects.get(id=technician_id, deleted=0)
    except lab_technician_profile.DoesNotExist:
        return Response({"error": "Invalid technician_id"}, status=404)

    # Get Lab Record
    try:
        record = lab_records.objects.get(order_id=order_id, deleted=0)
    except lab_records.DoesNotExist:
        return Response({"error": "Order ID does not exist. Create lab record first."}, status=404)

    # Assign technician
    record.technician_id = technician_obj

    # Optional fields to update
    optional_fields = [
        "category_of_collection", "date", "sale_person_name", "hospital_id",
        "order_ack_date", "sample_dispatch_date", "test_code_name",
        "clinician_name", "business_type"
    ]

    for field in optional_fields:
        value = request.data.get(field)
        if value not in [None, ""]:
            if field == "hospital_id":
                try:
                    hospital_obj = hospital_master.objects.get(id=value)
                    record.hospital_id = hospital_obj
                except hospital_master.DoesNotExist:
                    return Response({"error": "Invalid hospital_id"}, status=400)
            else:
                setattr(record, field, value)

    # Track modification
    record.modified_by = technician_obj.technician_name
    record.dtm_modified = timezone.now()
    record.save()

    return Response({
        "message": "Test assigned and updated successfully",
        "updated": True,
        "order_id": record.order_id,
        "technician": technician_obj.technician_name
    })

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def create_or_update_lab_record(request):

    # 1️⃣ Required patient fields
    patient_name = request.data.get("patient_name")
    mobile_no = request.data.get("mobile_no")

    if not patient_name or not mobile_no:
        return Response({"error": "patient_name and mobile_no are required"}, status=400)

    # Create or fetch patient
    patient_obj, _ = order_deatils.objects.get_or_create(
        patient_name=patient_name,
        mobile_no=mobile_no
    )

    # 2️⃣ Order ID is mandatory for create/update logic
    order_id = request.data.get("order_id")
    if not order_id:
        return Response({"error": "order_id is required"}, status=400)

    # Check if lab record already exists
    try:
        record = lab_records.objects.get(order_id=order_id, deleted=0)
        is_update = True
    except lab_records.DoesNotExist:
        record = None
        is_update = False

    # 3️⃣ Resolve Foreign Keys safely
    technician_id = request.data.get("technician_id")
    hospital_id = request.data.get("hospital_id")

    technician_obj = None
    hospital_obj = None

    if technician_id:
        try:
            technician_obj = lab_technician_profile.objects.get(id=technician_id)
        except:
            return Response({"error": "Invalid technician_id"}, status=400)

    if hospital_id:
        try:
            hospital_obj = hospital_master.objects.get(id=hospital_id)
        except:
            return Response({"error": "Invalid hospital_id"}, status=400)

    # 4️⃣ Common data fields
    fields = [
        "category_of_collection", "date", "sale_person_name", "order_ack_date",
        "sample_dispatch_date", "test_code_name", "clinician_name", "business_type",
        "payment_status", "payment_received", "tid_last6_digit", "date_of_transaction",
        "pheblo_service", "glp_charges", "pheblo_charges",
        "payout_amount", "payout_status", "date_of_payout_transferred",
        "remarks", "dev_remarks"
    ]

    data = {field: request.data.get(field) for field in fields}
    data["patient_id"] = patient_obj
    data["technician_id"] = technician_obj
    data["hospital_id"] = hospital_obj

    # 5️⃣ UPDATE Existing Record
    if is_update:
        for field, value in data.items():
            setattr(record, field, value)

        record.modified_by = "system"
        record.dtm_modified = timezone.now()
        record.save()

        return Response({
            "message": "Lab record updated successfully",
            "updated": True,
            "patient_id": patient_obj.id,
            "lab_record_id": record.id
        })

    # 6️⃣ CREATE New Record
    data["order_id"] = order_id
    data["dtm_created"] = timezone.now()

    new_record = lab_records.objects.create(**data)

    return Response({
        "message": "Lab record created successfully",
        "created": True,
        "patient_id": patient_obj.id,
        "lab_record_id": new_record.id
    })


#_________________________________AUTO DOWNLOAD EXCEL FROM EMAIL______#


import os
import base64
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
# ✅ ONLY Gmail Readonly scope
GMAIL_SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"]

BASE_DIR = os.path.dirname(__file__)

# 🔴 Don't reuse old token.json → use a NEW file name
GMAIL_TOKEN_PATH = os.path.join(BASE_DIR, "gmail_token.json")
CREDS_PATH = os.path.join(BASE_DIR, "credentials.json")  # your downloaded OAuth JSON


def get_gmail_service():
    print("\n🚀 START GMAIL AUTH")
    print("GMAIL_TOKEN_PATH:", GMAIL_TOKEN_PATH)
    print("CREDS_PATH:", CREDS_PATH)
    creds = None

    # Load existing Gmail token if present
    if os.path.exists(GMAIL_TOKEN_PATH):
        print("⚠️ gmail_token.json found, loading...")
        creds = Credentials.from_authorized_user_file(GMAIL_TOKEN_PATH, GMAIL_SCOPES)
        print("👉 Loaded token scopes:", creds.scopes)

        # If token doesn't have gmail.readonly, delete it
        if not creds.scopes or "https://www.googleapis.com/auth/gmail.readonly" not in creds.scopes:
            print("❌ gmail_token.json has WRONG scopes. Deleting it...")
            os.remove(GMAIL_TOKEN_PATH)
            creds = None
        else:
            print("✅ gmail_token.json has correct Gmail scope.")
    else:
        print("⚠️ gmail_token.json NOT found, will create a new one.")

    # If no valid creds, do OAuth
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            print("♻️ Refreshing expired token...")
            creds.refresh(Request())
        else:
            print("🔐 Opening browser for Google login (Gmail scope)...")
            flow = InstalledAppFlow.from_client_secrets_file(CREDS_PATH, GMAIL_SCOPES)
            creds = flow.run_local_server(port=0)
            print("✅ OAuth SUCCESS")

        with open(GMAIL_TOKEN_PATH, "w") as token_file:
            token_file.write(creds.to_json())
        print("✅ gmail_token.json saved with scopes:", creds.scopes)

    print("🔧 Building Gmail service...")
    service = build("gmail", "v1", credentials=creds)

    print("🔍 Checking Gmail profile...")
    profile = service.users().getProfile(userId="me").execute()
    print("👤 Logged in as:", profile.get("emailAddress"))

    return service


REQUIRED = {
    "sample_id": ["sample id", "sampleid", "sample"],
    "patient_name": ["patient name", "patientname"],
    "customer_name": ["customer name"],
    "clinician_name": ["clinician", "clinician name"],
    "test_name": ["test name", "test"],
    "order_booking_date": ["order booking", "booking date",'Order Booking Date'],
    "expected_report_date": ["expected", "expected report",'Expected Report Date (around)'],
}

def normalize(col):
    norm = col.lower().replace(" ", "").replace("-", "").replace("_", "")
    print(f"🔹 Normalizing column '{col}' -> '{norm}'")
    return norm
def fuzzy_match(norm_col, variations):
    for v in variations:
        key = normalize(v)
        if key in norm_col or norm_col in key:
            return True
    return False

def standardize_columns(df):
    print("🔄 Standardizing columns...")
    colmap = {}
    norm_cols = {normalize(c): c for c in df.columns}

    for std, variations in REQUIRED.items():
        for norm_col, original in norm_cols.items():
            if fuzzy_match(norm_col, variations):
                colmap[original] = std
                print(f"✅ Mapping '{original}' → '{std}'")
                break

    df_renamed = df.rename(columns=colmap)
    print("🔹 Final column names:", df_renamed.columns.tolist())
    return df_renamed
from dateutil import parser as dateparser

def safe_parse_date(value):
    if not value:
        return None
    try:
        return dateparser.parse(str(value), dayfirst=True)
    except:
        return None

def extract_order_id(body_text):
    print(f"🔍 Extracting order ID from snippet: {body_text[:50]}...")
    match = re.search(
        r"order\s*[_\-\s]*id\s*(?:[:\- ]+|is\s+)?\s*(\d+)",
        body_text,
        re.IGNORECASE
    )
    order_id = match.group(1) if match else None
    print(f"📦 Extracted Order ID: {order_id}")
    return order_id

def is_duplicate(row, order_id):
    print(f"🔄 Checking duplicates for sample_id: {row.get('sample_id')}, order_id: {order_id}")
    exists = order_deatils.objects.filter(
        sample_id=row.get("sample_id"),
        patient_name=row.get("patient_name"),
        customer_name=row.get("customer_name"),
        clinician_name=row.get("clinician_name"),
        order_booking_date=parse_datetime(str(row.get("order_booking_date"))),
    ).exists() or order_deatils.objects.filter(
        sample_id=row.get("sample_id"),
        order_id=order_id
    ).exists()
    print(f"❗ Duplicate exists: {exists}")
    return exists

def is_order_subject(subject):
    print(f"🔍 Checking if subject is an order acknowledgment: {subject}")
    if not subject:
        return False
    
    normalized = subject.lower()
    patterns = [
        r"order\s*acknowledg(e)?(ment)?",
        r"order[_\- ]*ack",
        r"acknowledg(e)?(ment)?\s*order",
    ]

    for pattern in patterns:
        if re.search(pattern, normalized, re.IGNORECASE):
            print("✅ Subject matches order acknowledgment pattern")
            return True

    print("❌ Subject does not match any pattern")
    return False

def extract_table_from_email(msg):
    print("📥 Extracting table from email...")
    try:
        body = ""
        payload = msg.get("payload", {})
        parts = payload.get("parts", [])
        for part in parts:
            if part.get("mimeType") == "text/html":
                data = part["body"]["data"]
                body = base64.urlsafe_b64decode(data).decode("utf-8")
                print("✅ HTML body found and decoded")
                break

        if not body:
            print("❌ No HTML body found")
            return None

        soup = BeautifulSoup(body, "html.parser")
        table = soup.find("table")
        if not table:
            print("❌ No table element found")
            return None

        df = pd.read_html(str(table))[0]
        print(f"📊 Table extracted with columns: {df.columns.tolist()}")
        return df

    except Exception as e:
        print("❌ Table extraction failed:", e)
        return None

def get_or_create_clinician(clinician_name):
    """
    Store clinician_name ONLY in doctor_name field.
    Do NOT store hospital_name.
    Prevent duplicates using doctor_name.
    """
    if not clinician_name:
        return None

    doctor_name = clinician_name.strip()

    # Check if doctor already exists
    obj = hospital_master.objects.filter(
        doctor_name__iexact=doctor_name,
        deleted=0
    ).first()

    if obj:
        print(f"✔ Clinician found: {doctor_name}")
        return obj

    # Create new clinician
    obj = hospital_master.objects.create(
        doctor_name=doctor_name,
        deleted=0
    )

    print(f"🆕 NEW clinician created: {doctor_name}")
    return obj

def parse_test_code_and_name(raw_value):
    """
    Converts: '[MGM2445] First Trimester Screening'
    Into:     test_code='MGM2445', test_name='First Trimester Screening'
    """
    if not raw_value:
        return None, None

    raw = str(raw_value).strip()

    # Pattern: [CODE] NAME
    match = re.match(r"\[(.*?)\]\s*(.*)", raw)
    if match:
        code = match.group(1).strip()
        name = match.group(2).strip()
        return code, name

    # If no [CODE] found, treat whole thing as name
    return None, raw

def get_or_create_test(raw_test_value):
    """
    Accepts raw format like:
        "[MGM2445] First Trimester screening (BetaHCG, PAPP-A)"

    Extracts test_code + test_name
    Prevents duplicates using exact case-insensitive match
    """

    test_code, test_name = parse_test_code_and_name(raw_test_value)

    # 1️⃣ Missing both? → do nothing
    if not test_code and not test_name:
        return None

    # 2️⃣ Check by test_code (highest priority)
    if test_code:
        obj = test_master.objects.filter(
            test_code__iexact=test_code,
            deleted=0
        ).first()
        if obj:
            print(f"✔ Test found by code: {test_code}")
            return obj

    # 3️⃣ Check by test_name
    if test_name:
        obj = test_master.objects.filter(
            test_name__iexact=test_name,
            deleted=0
        ).first()
        if obj:
            print(f"✔ Test found by name: {test_name}")
            return obj

    # 4️⃣ Create a new test
    obj = test_master.objects.create(
        test_code=test_code,
        test_name=test_name,
        deleted=0
    )
    print(f"🆕 NEW test created: {test_code} - {test_name}")
    return obj

from django.utils.dateparse import parse_datetime
def save_to_db(df, order_id):

    df = standardize_columns(df)

    for idx, row in df.iterrows():

        sample_id = row.get("sample_id")
        patient_name = row.get("patient_name")
        clinician_name = row.get("clinician_name")
        test_code = row.get("test_name")

        if not sample_id or not patient_name:
            print(f"⚠ Skipping row {idx}: Missing sample_id/patient_name")
            continue

        # --------- CLINICIAN HANDLING (AUTO CREATE) ----------
        clinician_obj = get_or_create_clinician(clinician_name)

        # --------- TEST MASTER HANDLING (AUTO CREATE) ----------
        # --------- TEST MASTER HANDLING (AUTO CREATE) ----------
        raw_test_value = row.get("test_name")   # full actual string from email

        test_obj = get_or_create_test(raw_test_value)   # separates code + name for test_master

        # Store full text in order_details & lab_records
        full_test_name = raw_test_value

        # --------- SAVE order_deatils ----------
        order_detail_obj, created = order_deatils.objects.update_or_create(
            sample_id=sample_id,
            order_id=order_id,
            defaults={
                "patient_name": patient_name,
                "customer_name": row.get("customer_name"),
                "clinician_name": clinician_name,
                "test_name": full_test_name,   # FULL string
                "order_booking_date": safe_parse_date(row.get("order_booking_date")),
                "expected_report_date": safe_parse_date(row.get("expected_report_date")),
            }
        )

        # --------- SAVE lab_records ----------
        lab_records.objects.update_or_create(
            order_id=order_id,
            patient_id=order_detail_obj,
            defaults={
                "clinician_id": clinician_obj,
                "test_name": full_test_name,   # FULL string
                "order_ack_date": safe_parse_date(row.get("order_booking_date")),
            }
        )

    print(f"✅ Saved all rows for order_id: {order_id}")
    return True


@csrf_exempt
def download_gmail_excels(request):
    try:
        print("\n==============================")
        print("📥 STARTING GMAIL DOWNLOAD")
        print("==============================")

        service = get_gmail_service()
        print("🔍 Searching emails...")
        results = service.users().messages().list(
            userId="me",
            q="subject:(Order Acknowledgment)"
        ).execute()

        messages = results.get("messages", [])
        print(f"📩 Found {len(messages)} matching emails")
        matched = []

        for msg in messages:
            print(f"\n📥 Fetching message ID: {msg['id']}")
            msg_data = service.users().messages().get(
                userId="me", id=msg["id"]
            ).execute()

            subject = next(
                (h["value"] for h in msg_data["payload"]["headers"]
                 if h["name"].lower() == "subject"),
                ""
            )
            print(f"📌 Subject: {subject}")

            snippet = msg_data.get("snippet", "")
            order_id = extract_order_id(snippet)

            df = extract_table_from_email(msg_data)
            if df is not None:
                print("📊 Table extracted successfully")
                save_to_db(df, order_id)
                matched.append(order_id)
            else:
                print("❌ No table found in email")

        print("✅ Gmail download process completed")
        return JsonResponse({
            "status": "success",
            "orders_saved": matched
        })

    except Exception as e:
        print("❌ ERROR:", e)
        return JsonResponse({"error": str(e)}, status=500)


# =============================
# 🔥 MAIN DOWNLOAD FUNCTION
# =============================
@csrf_exempt
def download_gmail_excelsold(request):
    try:
        print("\n🚀 Starting Download Process")

        service = get_gmail_service()
        results = service.users().messages().list(
            userId="me",
            q="has:attachment OR subject:(Order Acknowledgment)"
        ).execute()

        messages = results.get("messages", [])
        print(f"📩 Emails Found: {len(messages)}")

        matched_files = []
        skipped_files = []

        for msg in messages:
            msg_data = service.users().messages().get(userId="me", id=msg["id"]).execute()

            # ---- Extract Subject ----
            subject = ""
            for header in msg_data.get("payload", {}).get("headers", []):
                if header["name"].lower() == "subject":
                    subject = header["value"]
                    break

            normalized_subject = re.sub(r"[ _\-]+", "", subject).lower()

            if "orderacknowledgment" not in normalized_subject:
                print("❌ Skipped — Not an Order Acknowledgment mail")
                continue

            # ---- Extract Order ID ----
            body_text = msg_data.get("snippet", "")
            order_id = extract_order_id(body_text)
            print("📍 Extracted Order ID:", order_id)

            parts = msg_data["payload"].get("parts", [])
            excel_found = False

            # ===========================================================
            # 1️⃣ FIRST TRY READING EXCEL ATTACHMENTS
            # ===========================================================
            for part in parts:
                filename = part.get("filename", "")

                if not filename.lower().endswith((".xlsx", ".xls")):
                    continue

                excel_found = True
                print("\n📁 Processing File:", filename)

                attachment_id = part["body"]["attachmentId"]
                attachment = service.users().messages().attachments().get(
                    userId="me", messageId=msg["id"], id=attachment_id
                ).execute()

                file_data = base64.urlsafe_b64decode(attachment["data"])

                try:
                    df = pd.read_excel(io.BytesIO(file_data))
                    df = standardize_columns(df)

                    df["order_id"] = order_id

                    if save_to_db(df, order_id):
                        matched_files.append(filename)
                    else:
                        skipped_files.append({filename: "Column mismatch"})

                except Exception as e:
                    skipped_files.append({filename: str(e)})

            # ===========================================================
            # 2️⃣ IF NO EXCEL → FALLBACK TO PARSING TABLE FROM EMAIL BODY
            # ===========================================================
            if not excel_found:
                print("📌 No Excel found — Trying to extract table from body...")

                df = extract_table_from_email(msg_data)

                if df is not None:
                    df = standardize_columns(df)
                    df["order_id"] = order_id

                    if save_to_db(df, order_id):
                        matched_files.append("EmailBodyTable")
                        print("✔ Table Saved to DB")
                    else:
                        skipped_files.append({"EmailBodyTable": "Column mismatch"})
                else:
                    skipped_files.append({"EmailBodyTable": "No table detected"})
                    print("❌ No table found in email")

        return JsonResponse({
            "status": "success",
            "message": "Processing complete.",
            "matched_files": matched_files,
            "skipped_files": skipped_files
        })

    except Exception as e:
        print("🔥 FATAL ERROR:", e)
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
def extract_order_email_body(request):
    print("\n==============================")
    print("📥 API HIT: extract_order_email_body")
    print("==============================")

    try:
        service = get_gmail_service()

        # Search emails
        print("🔍 Searching emails with subject: 'Order Acknowledgment'")
        results = service.users().messages().list(
            userId="me",
            q='subject:"Order Acknowledgment"'
        ).execute()

        messages = results.get("messages", [])
        print(f"📩 Total emails found: {len(messages)}")

        if not messages:
            print("❌ No emails found")
            return JsonResponse({"message": "No matching emails found"})

        extracted_bodies = []

        for index, msg in enumerate(messages, start=1):
            print(f"\n📨 Processing Email {index}")
            print("📌 Message ID:", msg["id"])
            msg_data = service.users().messages().get(
                userId="me", id=msg["id"], format="full"
            ).execute()

            payload = msg_data.get("payload", {})
            parts = payload.get("parts", [])
            body_text = ""

            # Extract body from parts
            if parts:
                for part in parts:
                    mime = part.get("mimeType")
                    print("🔹 MIME Type Found:", mime)
                    if mime in ["text/plain", "text/html"]:
                        data = part.get("body", {}).get("data")
                        if data:
                            body_text = base64.urlsafe_b64decode(data).decode("utf-8")
                            print("\n========== ✅ EMAIL BODY START ==========\n")
                            print(body_text)
                            print("\n========== ✅ EMAIL BODY END ==========\n")
                            break
            else:
                # If email has no 'parts', check body directly
                data = payload.get("body", {}).get("data")
                if data:
                    body_text = base64.urlsafe_b64decode(data).decode("utf-8")
                    print("\n========== ✅ EMAIL BODY START ==========\n")
                    print(body_text)
                    print("\n========== ✅ EMAIL BODY END ==========\n")

            if not body_text:
                print("⚠️ No body extracted from this email")

            extracted_bodies.append({
                "message_id": msg["id"],
                "body": body_text
            })

        print("✅ ALL EMAILS PROCESSED SUCCESSFULLY")
        return JsonResponse({
            "status": "success",
            "total_emails": len(extracted_bodies),
            "emails": extracted_bodies
        })

    except Exception as e:
        print("❌ FINAL ERROR:", str(e))
        return JsonResponse({"error": str(e)}, status=500)


from .models import order_deatils
from .serializers import PatientProfileSerializer

@api_view(['GET'])
def get_order_deatilss(request):
    # Pagination setup
    paginator = PageNumberPagination()
    paginator.page_size = int(request.GET.get("page_size", 10))

    # Search filter
    query = request.GET.get("search", "")

    patients = order_deatils.objects.all().order_by('-created_at')

    if query:
        patients = patients.filter(
            Q(patient_name__icontains=query) |
            Q(mobile_no__icontains=query) |
            Q(sample_id__icontains=query) |
            Q(customer_name__icontains=query) |
            Q(clinician_name__icontains=query) |
            Q(test_name__icontains=query) |
            Q(order_id__icontains=query)
        )

    # Apply pagination
    result_page = paginator.paginate_queryset(patients, request)
    serializer = PatientProfileSerializer(result_page, many=True)

    return paginator.get_paginated_response(serializer.data)

# views.py
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q
from .models import order_deatils
from .serializers import PatientProfileSerializer

@api_view(['GET'])
@permission_classes([AllowAny])  
def get_order_deatilss(request):
    # Pagination setup
    paginator = PageNumberPagination()
    paginator.page_size = int(request.GET.get("page_size", 10))

    # Search filter
    query = request.GET.get("search", "")

    patients = order_deatils.objects.filter(deleted=0).order_by('-created_at')

    if query:
        patients = patients.filter(
            Q(patient_name__icontains=query) |
            Q(mobile_no__icontains=query) |
            Q(sample_id__icontains=query) |
            Q(customer_name__icontains=query) |
            Q(clinician_name__icontains=query) |
            Q(test_name__icontains=query) |
            Q(order_id__icontains=query)
        )

    # Apply pagination
    result_page = paginator.paginate_queryset(patients, request)
    serializer = PatientProfileSerializer(result_page, many=True)

    return paginator.get_paginated_response(serializer.data)


from .models import order_deatils
from .serializers import OrderDetailsSerializer

# ADD New Order
@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def add_orderold(request):
    serializer = OrderDetailsSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Order added successfully", "data": serializer.data})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


from django.db.models import Q
from django.utils import timezone

@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def add_order(request):
    serializer = OrderDetailsSerializer(data=request.data)
    if serializer.is_valid():
        order_instance = serializer.save()  # Save order_deatils

        # ----------------------
        # Lookup clinician in hospital_master (case-insensitive)
        # ----------------------
        clinician_name = order_instance.clinician_name or ""
        try:
            clinician = hospital_master.objects.get(
                doctor_name__iexact=clinician_name
            )
        except hospital_master.DoesNotExist:
            clinician = None  # No matching clinician found

        # ----------------------
        # Lookup test_code from test_master based on test_name
        # ----------------------
        test_full = order_instance.test_name or ""
        if order_instance.test_name:
            try:
                test_obj = test_master.objects.get(
                    test_name__iexact=order_instance.test_name
                )
                if test_obj.test_code:
                    # Format: [test_code] - test_name
                    test_full = f"[{test_obj.test_code}] - {order_instance.test_name}"
            except test_master.DoesNotExist:
                pass  # Keep original test_name if no match

        # ----------------------
        # Create lab_records entry
        # ----------------------
        lab_record_data = {
            "clinician_id": clinician,         # Can be None
            "order_id": order_instance.order_id,
            "patient_id": order_instance,      # ForeignKey to order_deatils
            "test_name": test_full,            # Store test_code if found
            "date": timezone.now(),            # or order_instance.order_booking_date
           
            "payment_status": "Pending",
            "payout_status": "Pending",
        }

        lab_records.objects.create(**lab_record_data)

        return Response({
            "message": "Order added successfully and Lab record created",
            "data": serializer.data
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# UPDATE Order by ID
@api_view(['PUT'])
@authentication_classes([])
@permission_classes([AllowAny])
def update_order(request, pk):
    try:
        order = order_deatils.objects.get(id=pk)
    except order_deatils.DoesNotExist:
        return Response({"error": "Order not found"}, status=status.HTTP_404_NOT_FOUND)

    serializer = OrderDetailsSerializer(order, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Order updated successfully", "data": serializer.data})
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["DELETE"])
@authentication_classes([])
@permission_classes([AllowAny])
def delete_order(request, pk):
    try:
        order = order_deatils.objects.get(id=pk, deleted=0)
    except order_deatils.DoesNotExist:
        return Response({"error": "order not found"}, status=404)

    order.deleted = 1
    order.save()

    return Response({"message": "Hospital deleted successfully"})


@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def get_order_by_id(request, id):
    try:
        order = order_deatils.objects.get(id=id)
        serializer = OrderDetailsSerializer(order)
        return Response(serializer.data)
    except order_deatils.DoesNotExist:
        return Response({"error": "Order not found"}, status=status.HTTP_404_NOT_FOUND)
    
from datetime import date
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from .models import order_deatils, lab_technician_profile, lab_records, hospital_master

@csrf_exempt
def assign_technician(request):
    if request.method not in ["POST", "PUT"]:
        return JsonResponse({"error": "POST or PUT required"})

    data = json.loads(request.body)

    order_id = data.get("order_id")
    technician_id = data.get("technician_id")
    category_of_collection = data.get("category")
    business_type = data.get("business_type", "B2C")

    # Optional fields
    test_name = data.get("test_name")
    payment_status = data.get("payment_status", "PENDING")
    payment_received = data.get("payment_received")
    tid_last6_digit = data.get("tid_last6_digit")
    date_of_transaction = data.get("date_of_transaction")
    pheblo_service = data.get("pheblo_service", False)
    glp_charges = data.get("glp_charges")
    pheblo_charges = data.get("pheblo_charges")
    payout_amount = data.get("payout_amount")
    payout_status = data.get("payout_status", "PENDING")
    date_of_payout_transferred = data.get("date_of_payout_transferred")
    hard_copy_update = data.get("hard_copy_update", False)

    # ------------------------------
    # VALIDATE Order & Technician
    # ------------------------------
    try:
        order_obj = order_deatils.objects.filter(order_id=order_id, deleted=0).order_by('-id').first()
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

    if not order_obj:
        return JsonResponse({"error": "Order not found"}, status=400)

    try:
        technician_obj = lab_technician_profile.objects.get(id=technician_id, deleted=0)
    except lab_technician_profile.DoesNotExist:
        return JsonResponse({"error": "Technician not found"}, status=400)

    # If clinician_id provided in input, use that record
    clinician_id_input = data.get("clinician_id")

    if clinician_id_input:
        clinician_obj = hospital_master.objects.filter(id=clinician_id_input, deleted=0).first()
    else:
        clinician_obj = hospital_master.objects.filter(
            doctor_name=order_obj.clinician_name,
            deleted=0
        ).first()


    # ------------------------------
    # CREATE or UPDATE Record
    # ------------------------------
    record, created = lab_records.objects.update_or_create(
        order_id=order_obj.order_id,   # 👉 UNIQUE KEY
        defaults={
            "patient_id": order_obj,
            "technician_id": technician_obj,
            "clinician_id": clinician_obj,

            # Meta Info
            "category_of_collection": category_of_collection,
            "date": date.today(),
            "order_ack_date": order_obj.order_booking_date,

            # Optional
            "test_name": test_name,
            "business_type": business_type,
            "payment_status": payment_status,
            "payment_received": payment_received,
            "tid_last6_digit": tid_last6_digit,
            "date_of_transaction": date_of_transaction,
            "pheblo_service": pheblo_service,
            "glp_charges": glp_charges,
            "pheblo_charges": pheblo_charges,
            "payout_amount": payout_amount,
            "payout_status": payout_status,
            "date_of_payout_transferred": date_of_payout_transferred,
            "hard_copy_update": hard_copy_update,

            "created_by": "system",
            "dtm_created": date.today(),
        }
    )

    return JsonResponse({
        "success": True,
        "record_id": record.id,
        "action": "created" if created else "updated",
        "msg": "Record created" if created else "Record updated"
    })

@csrf_exempt
def get_technician_dropdown(request):
    if request.method != "GET":
        return JsonResponse({"error": "GET required"}, status=405)

    techs = lab_technician_profile.objects.filter(deleted=0).values(
        "id", "technician_name", "mobile_no"
    )

    return JsonResponse({"success": True, "data": list(techs)}, safe=False)
@csrf_exempt
def get_hospital_dropdown(request):
    if request.method != "GET":
        return JsonResponse({"error": "GET required"}, status=405)

    hospitals = hospital_master.objects.filter(deleted=0).values(
        "id", "hospital_name", "doctor_name", 
    )

    return JsonResponse({"success": True, "data": list(hospitals)}, safe=False)

@csrf_exempt
def get_order_dropdown(request):
    if request.method != "GET":
        return JsonResponse({"error": "GET required"}, status=405)

    unique_data = (
        order_deatils.objects.filter(deleted=0)
        .values('order_id')  # select only order_id
        .distinct()
    )

    return JsonResponse(list(unique_data), safe=False)

@csrf_exempt
def get_hospital_dropdownbyorderid(request):
    if request.method != "GET":
        return JsonResponse({"error": "GET required"}, status=405)

    order_id = request.GET.get("order_id")  # <-- Receive order_id

    if order_id:
        # Fetch order record
        order_obj = order_deatils.objects.filter(order_id=order_id, deleted=0).order_by("-id").first()

        if order_obj and order_obj.clinician_name:
            # Search doctor by name
            matched_hospitals = hospital_master.objects.filter(
                doctor_name__icontains=order_obj.clinician_name,
                deleted=0
            ).values("id", "hospital_name", "doctor_name")

            if matched_hospitals.exists():
                return JsonResponse({"success": True, "data": list(matched_hospitals)}, safe=False)

    # If order not found OR no doctor match → return all
    hospitals = hospital_master.objects.filter(deleted=0).values(
        "id", "hospital_name", "doctor_name"
    )

    return JsonResponse({"success": True, "data": list(hospitals)}, safe=False)

from rest_framework.response import Response
from rest_framework.decorators import api_view
from django.utils.timezone import now
from .models import test_master
from .serializers import TestMasterSerializer


# ⬇ CREATE TEST
@api_view(['POST'])
@authentication_classes([])       
@permission_classes([AllowAny])
def create_test(request):
    data = request.data
    data["dtm_created"] = now()
    serializer = TestMasterSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response({"status": 200, "message": "Test created successfully", "data": serializer.data})
    return Response({"status": 400, "errors": serializer.errors})


# ⬇ GET ALL TESTS (Dropdown Use)
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q
from datetime import datetime

class StandardPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 200


@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def list_tests(request):

    qs = test_master.objects.filter(deleted=0).order_by('-id')

    # ---------------------
    # 🔍 Search 
    # ---------------------
    search = request.GET.get('search')
    if search:
        qs = qs.filter(
            Q(test_name__icontains=search) |
            Q(test_code__icontains=search) |
            Q(remarks__icontains=search) |
            Q(modified_by__icontains=search)
        )

    # ---------------------
    # 📅 Filter by date range
    # ---------------------
    start_date = request.GET.get("start_date")
    end_date = request.GET.get("end_date")

    if start_date and end_date:
        try:
            start = datetime.strptime(start_date, "%Y-%m-%d")
            end = datetime.strptime(end_date, "%Y-%m-%d")
            qs = qs.filter(dtm_created__date__range=[start, end])
        except:
            pass

    # ---------------------
    # 📄 Pagination
    # ---------------------
    paginator = StandardPagination()
    paginated_qs = paginator.paginate_queryset(qs, request)

    serializer = TestMasterSerializer(paginated_qs, many=True)

    return paginator.get_paginated_response({
        "status": 200,
        "data": serializer.data
    })


# ⬇ UPDATE TEST
@api_view(['PUT'])
@authentication_classes([])       
@permission_classes([AllowAny])
def update_test(request, id):
    try:
        test = test_master.objects.get(id=id, deleted=0)
    except:
        return Response({"status": 404, "message": "Test not found"})

    data = request.data
    data["dtm_modified"] = now()

    serializer = TestMasterSerializer(test, data=data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({"status": 200, "message": "Test updated successfully", "data": serializer.data})
    return Response({"status": 400, "errors": serializer.errors})


# ⬇ DELETE TEST (Soft Delete)
@api_view(['DELETE'])
@authentication_classes([])       
@permission_classes([AllowAny])
def delete_test(request, id):
    try:
        test = test_master.objects.get(id=id)
    except:
        return Response({"status": 404, "message": "Test not found"})

    test.deleted = 1
    test.save()

    return Response({"status": 200, "message": "Test deleted successfully"})

@api_view(['GET'])
@authentication_classes([])       
@permission_classes([AllowAny])
def get_test(request, id):
    test = test_master.objects.filter(id=id, deleted=0).first()
    if not test:
        return JsonResponse({"message": "Not found"}, status=404)

    return JsonResponse({
        "id": test.id,
        "test_name": test.test_name,
        "test_code": test.test_code,
        "remarks": test.remarks,
        'sub_category':test.sub_category,
        "category":test.category,
        "type":test.type,
        'sample_type':test.sample_type
    })

@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def test_dropdown(request):
    tests = (
        test_master.objects.filter(deleted=0)
        .values("id", "test_name", "test_code")
        .distinct()
        .order_by("test_name")
    )

    formatted = [
        {
            "id": t["id"],
            "label": f"[{t['test_code']}] - {t['test_name']}",  # formatted label with brackets
            "test_name": t["test_name"],
            "test_code": t["test_code"],
        }
        for t in tests
    ]

    return Response({"status": 200, "data": formatted})

from rest_framework.response import Response
from rest_framework.decorators import api_view
from django.core.paginator import Paginator
from django.db.models import Q
from .models import lab_records
@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def get_lab_records(request):
    page = int(request.GET.get("page", 1))
    page_size = int(request.GET.get("page_size", 10))
    search = request.GET.get("search", "")

    queryset = lab_records.objects.filter(deleted=0).order_by("-id")   # ⬅️ Last added first

    if search:
        queryset = queryset.filter(
            Q(order_id__icontains=search) |
            Q(test_name__icontains=search) |
            Q(business_type__icontains=search) |
            Q(payment_status__icontains=search)
        ).order_by("-id")  # keep ordering after search

    paginator = Paginator(queryset, page_size)
    results = paginator.get_page(page)

    data_list = list(results.object_list.values(
        "id",
        "order_id",
        "test_name",
        "date",
        "business_type",
        "payment_status",

        "technician_id",
        "technician_id__technician_name",
        "technician_id__mobile_no",

        "clinician_id",
        "clinician_id__hospital_name",
        "clinician_id__doctor_name",
        "clinician_id__city",

        "patient_id",
        "patient_id__patient_name",
        "patient_id__mobile_no",
        "patient_id__order_id",

        "order_ack_date",
        "sample_dispatch_date",
        "payment_received",
        "tid_last6_digit",
        "date_of_transaction",
        "pheblo_service",
        "glp_charges",
        "pheblo_charges",
        "payout_amount",
        "payout_status",
        "date_of_payout_transferred",
        "hard_copy_update",
        "remarks"
    ))

    return Response({
        "status": 200,
        "count": paginator.count,
        "total_pages": paginator.num_pages,
        "current_page": page,
        "page_size": page_size,
        "data": data_list,
    })


from .serializers import LabRecordSerializer

@api_view(['GET'])
def get_lab_record_by_order(request):
    order_id = request.query_params.get('order_id')  # <-- get from query param
    if not order_id:
        return Response({"detail": "order_id is required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        record = lab_records.objects.get(order_id=order_id, deleted=0)
        serializer = LabRecordSerializer(record)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except lab_records.DoesNotExist:
        return Response({"detail": "Record not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(["PATCH"])
def delete_lab_record(request, pk):
    try:
        record = lab_records.objects.get(id=pk)
        record.deleted = 1
        record.save()
        return Response({"message": "Record deleted successfully"}, status=200)
    except lab_records.DoesNotExist:
        return Response({"error": "Record not found"}, status=404)

@api_view(["DELETE"])
@authentication_classes([])
@permission_classes([AllowAny])
def delete_lab_record(request, id):
    try:
        lab_records = lab_records.objects.get(id=id, deleted=0)
    except lab_records.DoesNotExist:
        return Response({"error": "lab_records not found"}, status=404)

    lab_records.deleted = 1
    lab_records.save()

    return Response({"message": "lab_records deleted successfully"})



@api_view(['POST'])
@authentication_classes([])       
@permission_classes([AllowAny])
def import_test_masterold(request):

    excel_file = request.FILES.get("file")

    if not excel_file:
        return Response({"status": 400, "message": "No file uploaded"}, status=400)

    try:
        df = pd.read_excel(excel_file)
    except Exception as e:
        return Response({"status": 400, "message": f"Invalid Excel File: {str(e)}"}, status=400)

    # Convert all columns to lowercase for matching
    df.columns = df.columns.str.lower()

    required_cols = ["testname", "testcode", "remarks"]

    for col in required_cols:
        if col not in df.columns:
            return Response({"status": 400, "message": f"Missing column: {col}"}, status=400)

    created_count = 0
    errors = []

    # Convert Excel column names to expected serializer fields
    df.rename(columns={
        "testname": "test_name",
        "testcode": "test_code",
        "remarks": "remarks"
    }, inplace=True)

    # ------- Step 1: Check duplicates inside Excel file -------
    duplicate_rows = df[df.duplicated(subset=["test_name", "test_code"], keep=False)]

    if not duplicate_rows.empty:
        dup_list = duplicate_rows[["test_name", "test_code"]].to_dict("records")
        return Response({
            "status": 400,
            "message": "Duplicate test_name + test_code found inside Excel",
            "duplicates": dup_list
        }, status=400)

    # ------- Step 2: Check duplicates with Database -------
    existing = test_master.objects.values_list("test_name", "test_code")

    existing_set = set((x[0].strip().lower(), x[1].strip().lower()) for x in existing)

    for index, row in df.iterrows():

        key = (str(row["test_name"]).strip().lower(), str(row["test_code"]).strip().lower())

        if key in existing_set:
            errors.append({
                "row": index + 2,
                "message": "Duplicate in database: test_name + test_code already exists"
            })
            continue

        row_data = {
            "test_name": row["test_name"],
            "test_code": row["test_code"],
            "remarks": row["remarks"],
            "dtm_created": now()
        }

        serializer = TestMasterSerializer(data=row_data)
        if serializer.is_valid():
            serializer.save()
            created_count += 1
        else:
            errors.append({
                "row": index + 2,
                "errors": serializer.errors
            })

    return Response({
        "status": 200,
        "message": "Import completed",
        "total_rows": len(df),
        "created": created_count,
        "errors": errors
    })

@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def import_test_master(request):

    excel_file = request.FILES.get("file")

    if not excel_file:
        return Response({"status": 400, "message": "No file uploaded"}, status=400)

    try:
        df = pd.read_excel(excel_file)
    except Exception as e:
        return Response({"status": 400, "message": f"Invalid Excel File: {str(e)}"}, status=400)

    # Convert all columns to lowercase for matching
    df.columns = df.columns.str.lower().str.replace(" ", "")

    # Expected excel → django field mapping
    column_map = {
        "category": "category",
        "subcategory": "sub_category",
        "testname": "test_name",
        "testcode": "test_code",
        "type": "type",
        "sampletype": "sample_type",
        "remarks": "remarks",
    }

    # Check missing required columns
    required_cols = ["testname", "testcode", "remarks"]

    for col in required_cols:
        if col not in df.columns:
            return Response({"status": 400, "message": f"Missing column: {col}"}, status=400)

    # Rename Excel columns to Django fields
    df.rename(columns=column_map, inplace=True)

    created_count = 0
    errors = []

    # Check duplicate inside Excel
    duplicate_rows = df[df.duplicated(subset=["test_name", "test_code"], keep=False)]
    if not duplicate_rows.empty:
        dup_list = duplicate_rows[["test_name", "test_code"]].to_dict("records")
        return Response({
            "status": 400,
            "message": "Duplicate test_name + test_code found inside Excel",
            "duplicates": dup_list
        }, status=400)

    # Check duplicates with database
    existing = test_master.objects.values_list("test_name", "test_code")
    existing_set = set((x[0].strip().lower(), x[1].strip().lower()) for x in existing)

    for index, row in df.iterrows():

        key = (str(row["test_name"]).strip().lower(), str(row["test_code"]).strip().lower())

        if key in existing_set:
            errors.append({
                "row": index + 2,
                "message": "Duplicate in database: test_name + test_code already exists"
            })
            continue

        row_data = {
            "category": row.get("category", ""),
            "sub_category": row.get("sub_category", ""),
            "test_name": row["test_name"],
            "test_code": row["test_code"],
            "type": row.get("type", ""),
            "sample_type": row.get("sample_type", ""),
            "remarks": row.get("remarks", ""),
            "dtm_created": now()
        }

        serializer = TestMasterSerializer(data=row_data)
        if serializer.is_valid():
            serializer.save()
            created_count += 1
        else:
            errors.append({
                "row": index + 2,
                "errors": serializer.errors
            })

    return Response({
        "status": 200,
        "message": "Import completed",
        "total_rows": len(df),
        "created": created_count,
        "errors": errors
    })



import pandas as pd
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import hospital_master   # your model
from .serializers import HospitalSerializer


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def import_hospital_master(request):

    print("------ IMPORT API CALLED ------")

    excel_file = request.FILES.get("file")
    print("Uploaded file:", excel_file)

    if not excel_file:
        print("❌ No file uploaded")
        return Response({"status": 400, "message": "No file uploaded"}, status=400)

    # Read Excel
    try:
        df = pd.read_excel(excel_file)
        print("Excel columns:", df.columns.tolist())
        print("Total rows:", len(df))
    except Exception as e:
        print("❌ Excel read error:", e)
        return Response({"status": 400, "message": f"Invalid Excel File: {str(e)}"}, status=400)

    # Required Columns
    required_cols = ["HospitalName"]
    for col in required_cols:
        if col not in df.columns:
            print(f"❌ Missing required column: {col}")
            return Response({"status": 400, "message": f"Missing required column: {col}"}, status=400)

    created = 0
    errors = []

    print("------ STARTING ROW IMPORT ------")

    for index, row in df.iterrows():
        print(f"\nProcessing Row {index + 2} ---------------------")
        print("Row Data:", row.to_dict())

        hospital_name = str(row.get("HospitalName")).strip() if pd.notna(row.get("HospitalName")) else None
        print("Hospital Name:", hospital_name)

        if not hospital_name:
            print("❌ HospitalName empty")
            errors.append({"row": index + 2, "error": "HospitalName is empty"})
            continue

        # Duplicate check
        if hospital_master.objects.filter(hospital_name=hospital_name).exists():
            print("❌ Duplicate hospital:", hospital_name)
            errors.append({"row": index + 2, "error": "Duplicate hospital name"})
            continue

        # Image handling
        image_bytes = None
        image_path = row.get("Image") if "Image" in df.columns else None
        print("Image Path:", image_path)

        if pd.notna(image_path):
            try:
                with open(str(image_path).strip(), "rb") as f:
                    image_bytes = f.read()
                print("Image loaded successfully")
            except Exception as e:
                print("❌ Image load error:", e)
                errors.append({
                    "row": index + 2,
                    "error": f"Cannot open image file: {image_path}"
                })
                continue

        # Prepare row data
        row_data = {
            "hospital_name": hospital_name,
            "address": row.get("Address"),
            "phone": row.get("Phone"),
            "email": row.get("Email"),
            "city": row.get("City"),
            "location": row.get("Location"),
            "bank_name": row.get("BankName"),
            "account_no": row.get("AccountNo"),
            "branch_name": row.get("BranchName"),
            "ifsc_code": row.get("IFSC"),
            "saving_current": row.get("AccountType"),
            "gst": row.get("GST"),
        }

        print("Serializer Input:", row_data)

        serializer = HospitalSerializer(data=row_data)

        if serializer.is_valid():
            serializer.save(image=image_bytes)
            created += 1
            print("✅ Row saved successfully")
        else:
            print("❌ Serializer Error:", serializer.errors)
            errors.append({"row": index + 2, "errors": serializer.errors})

    print("\n------ IMPORT COMPLETED ------")
    print("Total Created:", created)
    print("Errors:", errors)

    return Response({
        "status": 200,
        "message": "Import completed",
        "total_rows": len(df),
        "created": created,
        "errors": errors
    }, status=200)

 
from .models import invoice
from .serializers import InvoiceSerializer
@api_view(['POST'])
def create_invoice(request):
    serializer = InvoiceSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"status": "success", "data": serializer.data})
    return Response({"status": "error", "errors": serializer.errors})

# --------------------------
# Get invoices (GET)
# --------------------------
@api_view(['GET'])
def get_invoices(request):
    invoices = invoice.objects.select_related(
        "lab_record_id__patient_id"
    ).all().order_by('-id')

    data = []

    for inv in invoices:
        lab = inv.lab_record_id
        patient = lab.patient_id  # order_deatils object

        data.append({
            "id": inv.id,
            "invoice_no": inv.invoice_no,
            "invoice_amount": inv.invoice_amount,
            "account_name": inv.account_name,
            "bill_to": inv.bill_to,
            "payment_mode": inv.payment_mode,
            "received_amount": inv.received_amount,
            "payment_received_date": inv.payment_received_date,

            # From lab_records
            "lab_record_id": lab.id,
            "test_name": lab.test_name,
            "order_id": lab.order_id,

            # From order_deatils
            "patient_name": patient.patient_name if patient else None,
           
        })

    return Response({"status": "success", "data": data})

from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.http import FileResponse
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.pagesizes import letter
from io import BytesIO
from .models import lab_records, invoice

from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import lab_records, invoice

@api_view(["POST"])
def generate_invoice(request):
    try:
        order_id = request.data.get("order_id")

        # 1. GET lab_record
        lab = lab_records.objects.select_related("patient_id").filter(order_id=order_id).first()
        if not lab:
            return Response({"status": "error", "message": "Invalid order_id"}, status=400)

        patient = lab.patient_id

        # 2. Generate Invoice Number
        last_invoice = invoice.objects.order_by("-id").first()
        next_id = (last_invoice.id + 1) if last_invoice else 1
        invoice_no = f"GLP-2025-C{1000 + next_id}"

        # 3. Create Invoice
        inv = invoice.objects.create(
            lab_record_id=lab,
            invoice_no=invoice_no,
            invoice_amount=request.data.get("invoice_amount"),
            received_amount=request.data.get("received_amount"),
            payment_mode=request.data.get("payment_mode"),
            bill_to=request.data.get("bill_to"),
            account_name=request.data.get("account_name")
        )

        # 4. RETURN ALL DETAILS ONLY (NO PDF)
        return Response({
            "status": "success",

            # Invoice
            "invoice_id": inv.id,
            "invoice_no": inv.invoice_no,
            "invoice_amount": inv.invoice_amount,
            "received_amount": inv.received_amount,
            "payment_mode": inv.payment_mode,
            "bill_to": inv.bill_to,
            "account_name": inv.account_name,
            "payment_received_date": inv.payment_received_date,

            # Lab details
            "lab_record_id": lab.id,
            "test_name": lab.test_name,
            "order_id": lab.order_id,

            # Patient
            "patient_name": patient.patient_name if patient else None,
        })

    except Exception as e:
        return Response({"status": "error", "message": str(e)}, status=500)

import json
import threading
import random
from datetime import timedelta
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from .models import login
def generate_otp():
    return str(random.randint(100000, 999999))
def send_otp_email(email, otp):
    subject = "Your OTP for GeneLifePlus"
    message = f"""
Dear User,

Your One Time Password (OTP) is: {otp}

This OTP is valid for the next 10 minutes.
Do not share it with anyone.

Regards,
Genelifeplus

"""
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [email])
@csrf_exempt
def send_otp_view(request):
    print("\n==============================")
    print("📥 STEP 1: send_otp_view called")
    print("Method:", request.method)

    if request.method != "POST":
        print("❌ Invalid method")
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        print("📥 Reading request.body:", request.body)
        data = json.loads(request.body.decode("utf-8"))
        print("📌 Decoded JSON:", data)

        username = data.get("username")
        print("➡️ Username received:", username)

        if not username:
            print("❌ No username provided")
            return JsonResponse({"error": "Username is required"}, status=400)

        # Check user
        print("🔍 Searching user in DB...")
        try:
            user = login.objects.get(user_name=username, deleted=0)
            print("🟢 User found:", user.user_name)
        except login.DoesNotExist:
            print("❌ User not found in DB")
            return JsonResponse({"error": "User not found"}, status=404)

        if not user.email:
            print("❌ User email missing")
            return JsonResponse({"error": "User has no registered email"}, status=400)

        # Generate OTP
        otp = generate_otp()
        print("🔢 Generated OTP:", otp)

        user.otp_code = otp
        user.otp_created_at = timezone.now()
        user.save(update_fields=["otp_code", "otp_created_at"])

        print("💾 OTP saved to database")

        # Send email
        print("📧 Sending OTP to:", user.email)
        threading.Thread(target=send_otp_email, args=(user.email, otp)).start()

        print("🟢 OTP email send thread started")
        print("==============================\n")

        return JsonResponse({"message": "OTP sent to registered email"}, status=200)

    except Exception as e:
        print("❌ EXCEPTION:", str(e))
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
def verify_otp_view(request):
    if request.method != "POST":
        return JsonResponse({"success": False, "error": "Method not allowed"}, status=405)

    try:
        data = json.loads(request.body.decode("utf-8"))
        username = data.get("username")
        otp = data.get("otp")

        if not username or not otp:
            return JsonResponse(
                {"success": False, "error": "Username and OTP are required"}, status=400
            )

        # Find user
        try:
            user = login.objects.get(user_name=username, deleted=0)
        except login.DoesNotExist:
            return JsonResponse({"success": False, "error": "User not found"}, status=404)

        # Check if OTP exists
        if not user.otp_code:
            return JsonResponse(
                {"success": False, "error": "No OTP generated. Please request again."},
                status=400,
            )

        # Expiry check (10 minutes)
        if user.otp_created_at and timezone.now() > user.otp_created_at + timedelta(minutes=10):
            return JsonResponse(
                {"success": False, "error": "OTP expired. Please request a new one."},
                status=400,
            )

        # Match OTP
        if str(user.otp_code) != str(otp):
            return JsonResponse(
                {"success": False, "error": "Invalid OTP"}, status=400
            )

        # Clear OTP after success
        user.otp_code = None
        user.otp_created_at = None
        user.save(update_fields=["otp_code", "otp_created_at"])

        return JsonResponse(
            {"success": True, "message": "OTP verified successfully"},
            status=200,
        )

    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

@csrf_exempt
def update_user_details(request):
    if request.method != "POST":
        return JsonResponse({"status": "error", "message": "Only POST allowed"}, status=400)

    # Parse JSON
    try:
        data = json.loads(request.body.decode("utf-8"))
    except:
        return JsonResponse({"status": "error", "message": "Invalid JSON"}, status=400)

    # Extract username
    username = data.get("username")
    if not username:
        return JsonResponse({"status": "error", "message": "username is required"}, status=400)

    # Get Login user
    try:
        user = login.objects.get(user_name=username, deleted=0)
    except login.DoesNotExist:
        return JsonResponse({"status": "error", "message": "User not found"}, status=404)

    # ------------------------------
    # UPDATE LOGIN TABLE
    # ------------------------------
    login_fields = [
        "email", "mobile_no", "role", "bank_name", "account_no",
        "branch_name", "ifsc_code", "saving_current", "gst",
        "remarks", "dev_remarks"
    ]

    for field in login_fields:
        if field in data:
            setattr(user, field, data[field])

    user.modified_by = username
    user.dtm_modified = now()
    user.save()

    # ------------------------------
    # UPDATE / CREATE TECHNICIAN PROFILE
    # ------------------------------
    tech, created = lab_technician_profile.objects.get_or_create(
        login_id=user,
        defaults={"technician_name": data.get("technician_name", user.user_name)}
    )

    tech_fields = [
        "technician_name", "mobile_no", "email_id", "age",
        "address", "medical_history", "blood_group",
        "remarks", "dev_remarks"
    ]

    for field in tech_fields:
        if field in data:
            setattr(tech, field, data[field])

    tech.modified_by = username
    tech.dtm_modified = now()
    tech.save()

    return JsonResponse({
        "status": "success",
        "message": "User and technician updated successfully"
    })

from django.forms.models import model_to_dict
import json

# ------------------------------
# GET USER + TECHNICIAN DETAILS
# ------------------------------
def get_user_details(request, username):
    try:
        user = login.objects.get(user_name=username, deleted=0)

        tech = lab_technician_profile.objects.filter(login_id=user, deleted=0).first()

        return JsonResponse({
            "status": "success",
            "login": model_to_dict(user),
            "technician": model_to_dict(tech) if tech else None
        })

    except login.DoesNotExist:
        return JsonResponse({"status": "error", "message": "User not found"}, status=404)

from django.http import JsonResponse
from django.utils import timezone
from django.db.models import Count, Sum
from datetime import timedelta
from .models import lab_records

from django.http import JsonResponse
from django.db.models import Count, Sum
from django.utils import timezone
from datetime import timedelta

from django.http import JsonResponse
from django.db.models import Sum
from django.utils import timezone
from datetime import timedelta
from .models import lab_records


def dashboard_report(request):
    report_type = request.GET.get("type", "daily")  # daily / weekly / monthly

    today = timezone.now().date()

    # Set date range
    if report_type == "daily":
        start_date = today
    elif report_type == "weekly":
        start_date = today - timedelta(days=7)
    elif report_type == "monthly":
        start_date = today - timedelta(days=30)
    else:
        return JsonResponse({"error": "Invalid type. Use daily/weekly/monthly"}, status=400)

    # Filter records in range
    records = lab_records.objects.filter(
        date__date__gte=start_date,
        date__date__lte=today,
        deleted=0
    )

    # Prepare response
    data = {
        "type": report_type,
        "start_date": str(start_date),
        "end_date": str(today),

        # Total orders count
        "total_orders": records.count(),

        # Total payment received (sum)
        "total_payment_received": records.aggregate(
            total=Sum("payment_received")
        )["total"] or 0,
    }

    return JsonResponse({"status": "success", "data": data})
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import lab_records
@api_view(["GET"])
def get_orders_by_business_type(request):
    business_types = ["B2B", "B2C", "Routine"]
    data = []

    for b_type in business_types:
        total_orders = lab_records.objects.filter(business_type=b_type).count()
        data.append({
            "business_type": b_type,
            "total_orders": total_orders
        })

    return Response({
        "status": "success",
        "data": data
    })
from django.db.models import Sum

@api_view(["GET"])
def get_payment_by_business_type(request):
    business_types = ["B2B", "B2C", "Routine"]
    data = []

    for b_type in business_types:
        total_payment = (
            lab_records.objects.filter(business_type=b_type)
            .aggregate(total=Sum("payment_received"))["total"] or 0
        )
        data.append({
            "business_type": b_type,
            "total_payment_received": total_payment
        })

    return Response({
        "status": "success",
        "data": data
    })


from datetime import datetime
from django.db import models
from django.db.models import Count
from django.db.models.functions import TruncHour, TruncDay, TruncMonth


@api_view(["GET"])
def dashboard_metricsold(request):
    print("\n================ DASHBOARD METRICS API CALLED ================\n")

    filter_type = request.GET.get("filter", "month")
    print("👉 Filter Type:", filter_type)

    today = datetime.today()
    print("👉 Today's Date:", today)

    # ------------------------------
    # 📌 DATE FILTERING
    # ------------------------------
    if filter_type == "day":
        queryset = lab_records.objects.filter(date__date=today.date(), deleted=0)
        trend_group = TruncHour("date")
        trend_label_format = "%I %p"

    elif filter_type == "month":
        queryset = lab_records.objects.filter(
            date__year=today.year, date__month=today.month, deleted=0
        )
        trend_group = TruncDay("date")
        trend_label_format = "%d %b"

    else:  # YEAR
        queryset = lab_records.objects.filter(date__year=today.year, deleted=0)
        trend_group = TruncMonth("date")
        trend_label_format = "%b"

    print("👉 Total Records After Date Filter:", queryset.count())

    # ------------------------------
    # 📌 CATEGORY COUNTS (Top Numbers)
    # ------------------------------
    glp_count = queryset.filter(category_of_collection="GLP").count()
    nonglp_count = queryset.filter(category_of_collection="NON-GLP").count()
    routine_count = queryset.filter(category_of_collection="Routine").count()

    print("👉 GLP:", glp_count)
    print("👉 NON-GLP:", nonglp_count)
    print("👉 Routine:", routine_count)

    # ------------------------------
    # 📌 REPORT STATUS (Registered / Completed)
    # ------------------------------
    registered_orders = queryset.filter(report_status="Registered").count()
    completed_orders = queryset.filter(report_status="Completed").count()

    print("👉 Registered Orders:", registered_orders)
    print("👉 Completed Orders:", completed_orders)

    # ------------------------------
    # 📌 TREND GRAPH (Line Chart)
    # ------------------------------
    trend_data = (
        queryset.annotate(period=trend_group)
        .values("period")
        .annotate(
            registered=Count("id", filter=models.Q(report_status="Registered")),
            completed=Count("id", filter=models.Q(report_status="Completed"))
        )
        .order_by("period")
    )

    print("\n👉 Raw Trend Data:", list(trend_data), "\n")

    labels = []
    registered_series = []
    completed_series = []

    for row in trend_data:
        label = row["period"].strftime(trend_label_format)
        labels.append(label)

        registered_series.append(row["registered"])
        completed_series.append(row["completed"])

        print(f"⏱ Period {label}: Registered={row['registered']} | Completed={row['completed']}")

    print("\n================ END DASHBOARD METRICS ================\n")

    return Response({
        "category_summary": {
            "glp": glp_count,
            "nonglp": nonglp_count,
            "routine": routine_count,
        },
        "order_summary": {
            "registered_orders": registered_orders,
            "completed_orders": completed_orders,
        },
        "trend": {
            "labels": labels,
            "registered": registered_series,
            "completed": completed_series,
        }
    })

from django.db.models.functions import TruncDay, TruncMonth, TruncYear
from django.db.models import Count, Sum, Q
from datetime import datetime
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import lab_records, order_deatils

@api_view(["GET"])
def dashboard_metrics(request):
    filter_type = request.GET.get("filter", "month")  # day / month / year

    today = datetime.today()

    # ------------------------------
    # TIME FILTER
    # ------------------------------
    if filter_type == "day":
        queryset = lab_records.objects.filter(date__date=today.date(), deleted=0)
        trend_group = TruncHour("date")
    elif filter_type == "year":
        queryset = lab_records.objects.filter(date__year=today.year, deleted=0)
        trend_group = TruncMonth("date")
    else:
        queryset = lab_records.objects.filter(
            date__year=today.year, date__month=today.month, deleted=0
        )
        trend_group = TruncDay("date")

    # ------------------------------
    # TOP SUMMARY
    # ------------------------------
    summary = {
        "total_orders": queryset.count(),
        "registered": queryset.filter(report_status="Registered").count(),
        "completed": queryset.filter(report_status="Completed").count(),
        "b2b": queryset.filter(business_type="B2B").count(),
        "b2c": queryset.filter(business_type="B2C").count(),
        "routine": queryset.filter(business_type="ROUTINE").count(),
    }

    # ------------------------------
    # COLLECTION CATEGORY SUMMARY
    # ------------------------------
    category_summary = {
        "glp": queryset.filter(category_of_collection="GLP").count(),
        "nonglp": queryset.filter(category_of_collection="NON-GLP").count(),
        "routine": queryset.filter(category_of_collection="Routine").count(),
    }

    # ------------------------------
    # PAYMENTS SUMMARY
    # ------------------------------
    payments = {
        "received": queryset.filter(payment_status="Received").aggregate(
            total=Sum("payment_received")
        )["total"] or 0,
        "pending": queryset.filter(payment_status="Pending").count(),
        "b2b": queryset.filter(payment_status="B2B").count(),
    }

    payout = {
        "payout_done": queryset.filter(payout_status="Paid").count(),
        "payout_pending": queryset.filter(payout_status="Pending").count(),
    }

    # ------------------------------
    # TREND GRAPH
    # ------------------------------
    trend_raw = (
        queryset.annotate(period=trend_group)
        .values("period")
        .annotate(
            orders=Count("id"),
            completed=Count("id", filter=Q(report_status="Completed")),
            payments=Sum("payment_received"),
        )
        .order_by("period")
    )

    labels, orders_series, completed_series, payments_series = [], [], [], []

    for row in trend_raw:
        labels.append(row["period"].strftime("%d %b"))
        orders_series.append(row["orders"])
        completed_series.append(row["completed"])
        payments_series.append(row["payments"] or 0)

    return Response({
        "summary": summary,
        "category_summary": category_summary,
        "payments": payments,
        "payout": payout,
        "trend": {
            "labels": labels,
            "orders": orders_series,
            "completed": completed_series,
            "payments": payments_series,
        }
    })

from django.db.models import Sum, Count, Q
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import lab_records

@api_view(["GET"])
def payment_summary_view(request):
    queryset = lab_records.objects.filter(deleted=0)

    data = {
        "total_received_amount": queryset.filter(payment_status="Received")
                                        .aggregate(total=Sum("payment_received"))["total"] or 0,

        "pending_payments": queryset.filter(payment_status="Pending").count(),

        "b2b_payments": queryset.filter(payment_status="B2B").count(),

        "payout_pending": queryset.filter(payout_status="Pending").count(),

        "payout_done": queryset.filter(payout_status="Paid").count(),
    }

    return Response(data)
