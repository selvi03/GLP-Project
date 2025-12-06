from django.db import models


class login(models.Model):
    email = models.EmailField(unique=True)
    user_name = models.CharField(max_length=100, unique=True)
    password = models.CharField(max_length=100)
    ROLE_CHOICES = (
    ("Super Admin", "Super Admin"),
    ("Manager", "Manager"),
    ("Employee", "Employee"),
    )
    mobile_no=models.CharField(max_length=15, db_index=True, blank=True, null=True)
    role = models.CharField(max_length=50, choices=ROLE_CHOICES, db_index=True)
    session_key= models.CharField(max_length=150, blank=True, null=True)
    bank_name= models.CharField(max_length=150, blank=True, null=True)
    account_no= models.CharField(max_length=150, blank=True, null=True)
    branch_name= models.CharField(max_length=150, blank=True, null=True)
    ifsc_code= models.CharField(max_length=150, blank=True, null=True)
    saving_current=models.CharField(max_length=150, blank=True, null=True)
    gst=models.CharField(max_length=150, blank=True, null=True)
    otp_code = models.CharField(max_length=6, null=True, blank=True)   # for OTP
    otp_created_at = models.DateTimeField(null=True, blank=True)
    created_by=models.CharField(max_length=40, blank=True, null=True)
    deleted= models.IntegerField(default=0)
    dtm_created= models.DateTimeField(null=True, blank=True)
    modified_by= models.CharField(max_length=100,null=True, blank=True)
    dtm_modified= models.DateTimeField(null=True, blank=True)
    remarks= models.TextField(max_length=1000,null=True, blank=True)
    dev_remarks= models.TextField(max_length=1000,null=True, blank=True)

    
    class Meta:
        indexes = [
            models.Index(fields=["email"]),
            models.Index(fields=["user_name"]),
            models.Index(fields=["role"]),
            models.Index(fields=["session_key"]),
            models.Index(fields=["deleted"]),
        ]

    def __str__(self):
        return self.user_name

class lab_technician_profile(models.Model):
    login_id = models.ForeignKey(login, on_delete=models.CASCADE, db_index=True)
    technician_name = models.CharField(max_length=150, db_index=True)
    mobile_no = models.CharField(max_length=15, db_index=True)
    email_id = models.EmailField(unique=True, db_index=True)
    age=models.IntegerField(default=0, null=True, blank=True, db_index=True)
    address = models.CharField(max_length=250, null=True, blank=True, db_index=True)
    medical_history=models.CharField(max_length=250, db_index=True,null=True, blank=True)
    blood_group=models.CharField(max_length=50, db_index=True,null=True, blank=True)
    created_by = models.CharField(max_length=40, blank=True, null=True)
    deleted = models.IntegerField(default=0, db_index=True)
    dtm_created = models.DateTimeField(null=True, blank=True)
    modified_by = models.CharField(max_length=100, null=True, blank=True)
    dtm_modified = models.DateTimeField(null=True, blank=True)
    remarks = models.TextField(max_length=1000, null=True, blank=True)
    dev_remarks = models.TextField(max_length=1000, null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=["technician_name"]),
            models.Index(fields=["mobile_no"]),
            models.Index(fields=["address"]),
        ]
        ordering = ["technician_name"]

    def __str__(self):
        return f"{self.technician_name} ({self.address})"

class hospital_master(models.Model):
    hospital_name = models.CharField(max_length=250,  db_index=True,null=True)
    doctor_name= models.CharField(max_length=200,  db_index=True,null=True)
    location = models.TextField(null=True, blank=True)
    mobile_no = models.CharField(max_length=15, null=True, blank=True, db_index=True)
    email_id = models.EmailField(null=True, blank=True, db_index=True)
    city = models.CharField(max_length=150, null=True, blank=True, db_index=True)
    image=models.BinaryField(null=True, blank=True)
    bank_name= models.CharField(max_length=150, blank=True, null=True)
    account_no= models.CharField(max_length=150, blank=True, null=True)
    branch_name= models.CharField(max_length=150, blank=True, null=True)
    ifsc_code= models.CharField(max_length=150, blank=True, null=True)
    saving_current=models.CharField(max_length=150, blank=True, null=True)
    gst=models.CharField(max_length=150, blank=True, null=True)
    created_by = models.CharField(max_length=100, null=True, blank=True)
    deleted = models.IntegerField(default=0,  db_index=True)
    dtm_created = models.DateTimeField(auto_now_add=True)
    modified_by = models.CharField(max_length=100, null=True, blank=True)
    dtm_modified = models.DateTimeField(auto_now=True)
    remarks = models.TextField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=["hospital_name"]),
            models.Index(fields=["mobile_no"]),
            models.Index(fields=["city"]),
           
            models.Index(fields=["deleted"]),
        ]
        ordering = ["hospital_name"]

    def __str__(self):
        return self.hospital_name

class order_deatils(models.Model):
    patient_name = models.CharField(max_length=200, db_index=True,null=True, blank=True,)
    mobile_no = models.CharField(max_length=15, db_index=True,null=True, blank=True)
    sample_id= models.CharField(max_length=15, db_index=True,null=True, blank=True)
    history = models.BinaryField(null=True, blank=True)
    customer_name=models.CharField(max_length=250, db_index=True,null=True, blank=True,)
    clinician_name=models.CharField(max_length=250, db_index=True,null=True, blank=True,)
    test_name=models.CharField(max_length=250, db_index=True,null=True, blank=True,)
    order_booking_date = models.DateTimeField(null=True, blank=True)
    expected_report_date = models.DateTimeField(null=True, blank=True)
    order_id=models.CharField(max_length=250, db_index=True,null=True, blank=True,)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    deleted = models.IntegerField(default=0, db_index=True)
 
    class Meta:
        indexes = [
            models.Index(fields=["patient_name"]),
            models.Index(fields=["mobile_no"]),
           
        ]
        ordering = ["patient_name"]

    def __str__(self):
        return f"{self.patient_name} ({self.mobile_no})"

class lab_records(models.Model):
    CATEGORY_CHOICES = (
        ("GLP", "GLP"),
        ("NON-GLP", "NON-GLP"),
        ("ROUTINE", "Routine"),
    )
    PAYOUT_STATUS_CHOICES = (
    ("Paid", "Paid"),
    ("Pending", "Pending"),
    ("Failed", "Failed"),
    )
    PAYMENT_STATUS_CHOICES = (
    ("Received", "Received"),
    ("Pending", "Pending"),
    ("B2B", "B2B"),
    )
    BUSINESS_TYPE_CHOICES = (
    ("B2B", "B2B"),
    ("B2C", "B2C"),
    ("ROUTINE", "Routine"),
    )

    category_of_collection = models.CharField( max_length=50, choices=CATEGORY_CHOICES, db_index=True)
    date =  models.DateTimeField(null=True, blank=True)
    technician_id = models.ForeignKey(lab_technician_profile, on_delete=models.CASCADE,null=True, blank=True)
    clinician_id = models.ForeignKey( hospital_master, on_delete=models.SET_NULL, null=True, blank=True, db_index=True)
    order_id = models.CharField( max_length=100, unique=True, null=True, blank=True, db_index=True)
    order_ack_date =  models.DateTimeField(null=True, blank=True)
    sample_dispatch_date =  models.DateTimeField(null=True, blank=True)
    patient_id = models.ForeignKey(order_deatils, on_delete=models.CASCADE,null=True, blank=True)
    test_name = models.CharField(max_length=200, null=True, blank=True)
    
    business_type = models.CharField(
        max_length=100,
        choices=BUSINESS_TYPE_CHOICES,
        null=True,
        blank=True,
        db_index=True
    )

    payment_status = models.CharField(
        max_length=50,
        choices=PAYMENT_STATUS_CHOICES,
        default="PENDING",
        db_index=True
    )
    payment_received = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    tid_last6_digit = models.CharField(max_length=6, null=True, blank=True, db_index=True)
    date_of_transaction =  models.DateTimeField(null=True, blank=True)
    pheblo_service = models.BooleanField(default=False,null=True, blank=True)
    glp_charges = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    pheblo_charges = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    payout_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    payout_status = models.CharField(
        max_length=50,
        choices=PAYOUT_STATUS_CHOICES,
        default="PENDING",
        db_index=True
    )
    date_of_payout_transferred =  models.DateTimeField(null=True, blank=True)
    hard_copy_update = models.BooleanField(default=False)
    utr_upi_time=models.DateTimeField(null=True, blank=True)
    mg_billing=models.CharField(max_length=250, blank=True, null=True)
    report_status=models.CharField(max_length=250, blank=True, null=True)
 
    created_by = models.CharField(max_length=40, blank=True, null=True)
    deleted = models.IntegerField(default=0, db_index=True)
    dtm_created = models.DateTimeField(null=True, blank=True)
    modified_by = models.CharField(max_length=100, null=True, blank=True)
    dtm_modified = models.DateTimeField(null=True, blank=True)
    remarks = models.TextField(max_length=1000, null=True, blank=True)
    dev_remarks = models.TextField(max_length=1000, null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=["date"]),
            
            models.Index(fields=["order_id"]),
           
          
            models.Index(fields=["business_type"]),
            models.Index(fields=["payment_status"]),
            models.Index(fields=["payout_status"]),
            models.Index(fields=["date_of_transaction"]),
            models.Index(fields=["date_of_payout_transferred"]),
            models.Index(fields=["tid_last6_digit"]),
        ]
        ordering = ["-date"]

    def __str__(self):
        return f"{self.order_id} - {self.patient_name}"

class invoice(models.Model):
    CATEGORY_CHOICES = (
        ("GLP", "GLP"),
        ("NON-GLP", "NON-GLP"),
        ("ROUTINE", "Routine"),
    )
    
    category_of_collection = models.CharField( max_length=50, choices=CATEGORY_CHOICES, db_index=True)
    lab_record_id = models.ForeignKey(   lab_records,   on_delete=models.CASCADE,   related_name="invoices",   db_index=True )
    account_name = models.CharField(max_length=200, db_index=True)
    invoice_no = models.CharField(max_length=100, unique=True, db_index=True)
    bill_to = models.CharField(max_length=100, db_index=True,null=True, blank=True)
    invoice_amount = models.DecimalField(max_digits=12, decimal_places=2)  
    payment_received_date =  models.DateTimeField(null=True, blank=True)
    received_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    payment_mode = models.CharField( max_length=50, null=True, blank=True, db_index=True )  # Cash, UPI, NEFT, IMPS, Cheque etc.
    tds_percentage = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    remarks = models.TextField(null=True, blank=True)
    created_by = models.CharField(max_length=100, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    modified_by = models.CharField(max_length=100, null=True, blank=True)
    modified_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["account_name"]),
            models.Index(fields=["invoice_no"]),
            models.Index(fields=["category_of_collection"]),
            models.Index(fields=["payment_received_date"]),
            models.Index(fields=["payment_mode"]),
        ]
        ordering = ["-payment_received_date"]

    def __str__(self):
        return f"invoice {self.invoice_no} ({self.category_of_collection})"

class technician_attendance(models.Model):
    technician_profile_id = models.ForeignKey(
        lab_technician_profile,
        on_delete=models.CASCADE,
        related_name="attendance",
        db_index=True
    )
    
    date = models.DateField(db_index=True)

    attendance_status = (
        ("present", "Present"),
        ("absent", "Absent"),
        ("half-day", "Half Day"),
        ("leave", "Leave"),
        ("holiday", "Holiday"),
    )

    status = models.CharField(max_length=20, choices=attendance_status, default="present", db_index=True)
    remarks = models.TextField(null=True, blank=True)
    created_by = models.CharField(max_length=100, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    modified_by = models.CharField(max_length=100, null=True, blank=True)
    modified_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["technician_profile_id"]),  # FIXED
            models.Index(fields=["date"]),
            models.Index(fields=["status"]),
        ]
        unique_together = ("technician_profile_id", "date")  # FIXED
        ordering = ["-date"]

    def __str__(self):
        return f"{self.technician_profile_id.technician_name} - {self.date} ({self.status})"

class gps_location(models.Model):
    technician = models.ForeignKey(lab_technician_profile, on_delete=models.CASCADE)
    latitude = models.FloatField()
    longitude = models.FloatField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-timestamp"]

class test_master(models.Model):
    test_name = models.CharField(max_length=250, blank=True, null=True)
    test_code=models.CharField(max_length=100, blank=True, null=True)
    category = models.CharField(max_length=250, blank=True, null=True)
    sub_category=models.CharField(max_length=100, blank=True, null=True)
    type=models.CharField(max_length=100, blank=True, null=True)
    sample_type=models.CharField(max_length=100, blank=True, null=True)
    deleted= models.IntegerField(default=0)
    dtm_created= models.DateTimeField(null=True, blank=True)
    modified_by= models.CharField(max_length=100,null=True, blank=True)
    dtm_modified= models.DateTimeField(null=True, blank=True)
    remarks= models.TextField(max_length=1000,null=True, blank=True)
  
    
 

