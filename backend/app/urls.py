from django.urls import path
from .views import register_user,logout_user
from . import views

urlpatterns = [
    #__________________________________Login________________________________#
    path("api/register/", register_user, name="register"),
   path("api/send-otp/", views.send_otp_view, name="send_otp"),
    path("api/verify-otp/", views.verify_otp_view, name="verify_otp"),

    path("api/login/",views.get_login_by_username, name="login"),
    path("api/logout/", logout_user, name="logout"),
   path("api/user/update/<int:user_id>/", views.update_user, name="update_user"),
   path("api/user/delete/<int:user_id>/", views.delete_user, name="delete_user"),
   path("api/user/<int:user_id>/", views.get_user, name="get_user"),
   
  path("api/user_by_username/<str:username>/", views.get_user_by_username),

    path("api/user/all/", views.get_all_users, name="get_user"),
    #______________________________Lab_technician_profile______________________#
  
   path("api/technician/create/", views.create_lab_technician, name="create_lab_technician"),
   
     #______________________________Hospital_master______________________#
   path("api/hospital/create/", views.create_hospital, name="create_hospital"),
   path("api/hospital/all/", views.get_all_hospitals, name="get_all_hospitals"),
    path("api/hospital/<int:hospital_id>/", views.get_hospital, name="get_hospital"),
    path("api/hospital/update/<int:hospital_id>/", views.update_hospital, name="update_hospital"),
    path("api/hospital/delete/<int:hospital_id>/", views.delete_hospital, name="delete_hospital"),

    #_____________________________________Technician Attendance api _______________________#
    path("api/attendance/add-update/", views.add_update_attendance, name="add_update_attendance"),

    #_________________________________________Lab_record_______________________________#
  path("api/lab-record/create_or_update/", views.create_or_update_lab_record, name="add_update_lab_record"),
   path("api/assign_test_to_technician/", views.assign_test_to_technician, name="assign_test_to_technician"),
   path("api/download-gmail-excels/", views.download_gmail_excels, name="download_gmail_excels"),
   
   path('api/order_reg/', views.get_order_deatilss, name='get_order_deatilss'),

    path('api/orders/add/', views.add_order, name='add_order'),
    path('api/orders/update/<int:pk>/', views.update_order, name='update_order'),
    path('api/orders/delete/<int:pk>/', views.delete_order, name='delete_order'),
path('api/orders/<int:id>/', views.get_order_by_id, name='get_order_by_id'),
 path("api/assign-technician/", views.assign_technician, name="assign_technician"),
   path("api/get_user/<str:username>/", views.get_user_details, name="get_user_details"),
    path("api/update_user/", views.update_user_details, name="update_user_details"),

#_______________________________dropdown api_______#

 path("api/get-technicians/", views.get_technician_dropdown),
    path("api/get-clinician/", views.get_hospital_dropdown),
    path("api/get-orders/", views.get_order_dropdown),
      path("api/get-cliniciabyid/", views.get_hospital_dropdownbyorderid),
 #_____________________________test_master_________________#

 path("api/tests/create/", views.create_test),
    path("api/tests/", views.list_tests),
    path("api/tests/update/<int:id>/", views.update_test),
    path("api/tests/delete/<int:id>/", views.delete_test),
path("api/tests/dropdown/", views.test_dropdown),
path("api/tests/<int:id>/", views.get_test),

#____________________________Lab Records____________#

 path("api/lab-records/", views.get_lab_records, name="get_lab_records"),

 path('api/lab-records-byid/', views.get_lab_record_by_order, name='get_lab_record_by_order'),
 path("api/lab-records/delete/<int:pk>/", views.delete_lab_record),
path("api/import-test-master/", views.import_test_master, name="import_test_master"),
path('api/import-hospital-master/', views.import_hospital_master, name='import-hospital'),
    path('api/invoice/', views.get_invoices, name='get_invoices'),         # GET
    path('api/invoice/create/', views.create_invoice, name='create_invoice'),  # POST
 path("api/extract-order-email/", views.extract_order_email_body),
 path('api/generate/invoice/', views.generate_invoice, name='generate_invoice'),         # GET
  path("api/dashboard-report/", views.dashboard_report),
 path("api/orders-by-business/", views.get_orders_by_business_type),
  path("api/dashboard/metrics/", views.dashboard_metrics, name="dashboard-metrics"),
    path("api/payment-by-business/", views.get_payment_by_business_type),
path("api/dashboard/payment-summary/", views.payment_summary_view),

]
