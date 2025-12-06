import axios from "axios";

const API_URL = "http://localhost:8000";

/**
 * Register User API
 * @param {Object} user - user registration details
 */
export function addRegisterApi(user) {
  return axios
    .post(`${API_URL}/api/register/`, {
      email: user.email,
     // user_name: user.user_name,
      password: user.password,
      role: user.role,
      mobile_no:user.mobile_no,
      bank_name: user.bank_name,
      account_no: user.account_no,
      branch_name: user.branch_name,
      ifsc_code: user.ifsc_code,
      saving_current: user.saving_current,
      gst: user.gst,
      created_by: user.created_by,
    })
    .then((response) => response.data)
    .catch((error) => {
      console.error("Error registering user:", error);
    });
}
export function LoginApi({ user_name, password }) {
  console.log("📌 STEP 1 → Calling Login API", user_name, password);

  return axios
    .get(`${API_URL}/api/login/`, {
      params: { user_name, password },
    })
    .then((response) => {
      console.log("📌 STEP 2 → Login API Success:", response.data);
      return response.data;
    })
    .catch((error) => {
      console.error("❌ Login API Error:", error);
      throw error;
    });
}


export function LogoutApi(user_name) {
  return axios
    .post(`${API_URL}/api/logout/`, {
      user_name: user_name,
    })
    .then((response) => response.data)
    .catch((error) => {
      console.error("Logout error:", error);
    });
}

export function getAllUsersApi(page = 1, search = "", page_size = 10) {
  console.log("📌 Calling Get All Users API");

  return axios
    .get(`${API_URL}/api/user/all/`, {
      params: {
        page,
        search,
        page_size,
      },
    })
    .then((response) => {
      console.log("📌 Get All Users API Success:", response.data);
      return response.data; // includes results, count, next, previous
    })
    .catch((error) => {
      console.error("❌ Get All Users API Error:", error);
      throw error;
    });
}

export function updateUserApi(user_id, data) {
  return axios.put(`${API_URL}/api/user/update/${user_id}/`, data);
}
export function getusernamebyUserApi(user_name) {
  return axios.get(`${API_URL}/api/user_by_username/${user_name}/`);
}


export const deleteUserApi = async (userId) => {
  return await axios.delete(`${BASE_URL}/api/user/delete/${userId}/`);
};

export function createHospitalApi(data) {
  return axios.post(`${API_URL}/api/hospital/create/`, data, {
    headers: { "Content-Type": "multipart/form-data" }
  });
}

export function getAllHospitalsApi(params = {}) {
  return axios.get(`${API_URL}/api/hospital/all/`, { params });
}

export function getHospitalApi(hospital_id) {
  return axios.get(`${API_URL}/api/hospital/${hospital_id}/`);
}

export function updateHospitalApi(hospital_id, data) {
  // Debug: print all FormData keys and values
  if (data instanceof FormData) {
    console.log("FormData being sent to backend:");
    for (let pair of data.entries()) {
      console.log(pair[0], pair[1]);
    }
  } else {
    console.log("Data being sent to backend:", data);
  }

  return axios.put(`${API_URL}/api/hospital/update/${hospital_id}/`, data, {
    headers: {
      "Content-Type": "multipart/form-data", // Ensure files are sent correctly
    },
  });
}

export function deleteHospitalApi(hospital_id) {
  return axios.delete(`${API_URL}/api/hospital/delete/${hospital_id}/`);
}
export function getAllordersApi(page = 1, search = "") {
  return axios.get(`${API_URL}/api/order_reg/`, {
    params: {
      page,
      search
    }
  });
}

export function addOrderApi(data) {
  return axios.post(`${API_URL}/api/orders/add/`, data);
}

// Update order by ID
export function updateOrderApi(id, data) {
  return axios.put(`${API_URL}/api/orders/update/${id}/`, data);
}

// Soft delete order by ID
export function deleteOrderApi(id) {
  return axios.delete(`${API_URL}/api/orders/delete/${id}/`);
}
export function getOrderByIdApi(id) {
  return axios.get(`${API_URL}/api/orders/${id}/`);
}
export const downloadGmailExcelApi = async () => {
    console.log("📌 downloadGmailExcelApi called"); // log when API is called
    try {
        const response = await axios.get(`${API_URL}/api/download-gmail-excels/`);
        console.log("✅ Gmail API response:", response.data); // log response from backend
        return response;
    } catch (error) {
        console.error("❌ Gmail API error:", error);
        throw error;
    }
};

export function updateGpsLocationApi(data) {
  return axios.post(`${API_URL}/api/gps/update/`, data);
}

export function assignTechnicianApi(data) {
  return axios.post(`${API_URL}/api/assign-technician/`, data);
}

export function getTechniciansApi() {
  return axios.get(`${API_URL}/api/get-technicians/`);
}

export function getclinicianApi() {
  return axios.get(`${API_URL}/api/get-clinician/`);
}

export function getOrdersApi() {
  return axios.get(`${API_URL}/api/get-orders/`);
}
export function getClinicianByOrderIdApi(order_id) {
  return axios.get(`${API_URL}/api/get-cliniciabyid/`, {
    params: { order_id }
  });
}
export function getTestsApi(page = 1, pageSize = 10, search = "") {
  return axios.get(`${API_URL}/api/tests/`, {
    params: {
      page: page,
      page_size: pageSize,
      search: search || undefined,
      
    },
  });
}

export function getLabrecordApi(page = 1, pageSize = 10, search = "") {
  console.log("📌 [API CALL START] getLabrecordApi()");
  console.log("➡ Page:", page);
  console.log("➡ Page Size:", pageSize);
  console.log("➡ Search:", search);

  const params = {
    page: page,
    page_size: pageSize,
    search: search || undefined,
  };

  console.log("📝 Final Params Sent:", params);

  const url = `${API_URL}/api/lab-records/`;
  console.log("🌐 API URL:", url);

  return axios
    .get(url, { params })
    .then((res) => {
      console.log("✅ [API SUCCESS] Status:", res.status);
      console.log("📦 Response Data:", res.data);
      return res;
    })
    .catch((err) => {
      console.error("❌ [API ERROR]", err);
      if (err.response) {
        console.error("❌ Error Status:", err.response.status);
        console.error("❌ Error Data:", err.response.data);
      }
      throw err;
    });
}

// CREATE TEST
export function createTestApi(data) {
  return axios.post(`${API_URL}/api/tests/create/`, data);
}

// GET TEST BY ID
export function getTestByIdApi(id) {
  return axios.get(`${API_URL}/api/tests/${id}/`);
}

// UPDATE TEST BY ID
export function updateTestApi(id, data) {
  return axios.put(`${API_URL}/api/tests/update/${id}/`, data);
}

// DELETE TEST BY ID
export function deleteTestApi(id) {
  return axios.delete(`${API_URL}/api/tests/delete/${id}/`);
}

export function getTestDropdownApi() {
  return axios.get(`${API_URL}/api/tests/dropdown/`);
}
// api.js or your API file
export function getLab_recordByIdApi(order_id) {
  return axios.get(`${API_URL}/api/lab-records-byid/`, {
    params: { order_id }   // <-- send order_id as query param
  });
}
export function deleteLabrecordApi(id) {
  return axios.delete(`${API_URL}/api/lab-records/delete/${id}/`);
}
export const importTestMasterApi = (formData) => {
  return axios.post(`${API_URL}/api/import-test-master/`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};

export const importHospitalApi = (file) => {
  const formData = new FormData();
  formData.append("file", file);

  return axios.post(`${API_URL}/api/import-hospital-master/`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};
export function createInvoiceApi(data) {
  return axios.post(`${API_URL}/api/generate/invoice/`, data);
}
export function getInvoiceInputApi() { 
  return axios.get(`${API_URL}/api/generate/invoice/`);
}

export function send_otp_API(username) {
  return axios.post(`${API_URL}/api/send-otp/`, { username });
}
export function verify_otp_API(username, otp) {
  console.log("Sending OTP verify request:", { username, otp }); // <-- Add this line

  return axios
    .post(`${API_URL}/api/verify-otp/`, JSON.stringify({ username, otp }), {
      headers: {
        "Content-Type": "application/json",
      },
    })
    .then((response) => {
      console.log("OTP verify response:", response.data); // <-- Add this line
      return response.data;
    })
    .catch((err) => {
      console.error("OTP verify error:", err.response?.data || err);
      throw err;
    });
}


export function getTechnicianApi(username) {
  return axios.get(`${API_URL}/api/get_user/${username}/`);
}

export function updatetechnicianApi(data) {
  return axios.post(`${API_URL}/api/update_user/`, data);
}

export const getDashboardReportApi = (type) => {
  return axios.get(`${API_URL}/api/dashboard-report/`, {
    params: { type: type } 
  });
};

// API call to get total orders by business type
export const getcountbybussinesApi = () => {
  return axios.get(`${API_URL}/api/orders-by-business/`);
};

// API call to get total payment by business type
export const getpaymentbybussinessApi = () => {
  return axios.get(`${API_URL}/api/payment-by-business/`);
};

export const getDashboadmetricReportApi = (filterType) => {
  return axios.get(`${API_URL}/api/dashboard/metrics/`, {
    params: { filter: filterType }
  });
};
export const getPaymentSummaryApi = () => {
  return axios.get(`${API_URL}/api/dashboard/payment-summary/`);
};
