import React, { useState, useEffect } from "react";
import { addRegisterApi } from "../../api/endpoint";
import Breadcrumb from "../../layouts/Breadcrumb";
import UserTable from "./Usertable";
function RegisterUser() {
  const loggedInUser = localStorage.getItem("user_name") ;
const loggedInUserRole = localStorage.getItem("user_role") ;
console.log("role with name", loggedInUserRole, loggedInUser)

  const [formData, setFormData] = useState({
   // user_name: "",
    password: "",
    role: "",
    email: "",
    mobile_no: "",
    bank_name: "",
    account_no: "",
    branch_name: "",
    ifsc_code: "",
    saving_current: "",
    gst: "",
    created_by: loggedInUser,
  });

  useEffect(() => {
    setFormData((prev) => ({ ...prev, created_by: loggedInUser }));
  }, [loggedInUser]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // -------------------- SUBMIT FUNCTION WITH API CALL --------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    // ---- Mandatory validations ----
    if (
     // !formData.user_name ||

      !formData.role ||
      !formData.email ||
      !formData.mobile_no
    ) {
      alert("Please fill all mandatory fields!");
      return;
    }

    try {
      const response = await addRegisterApi(formData);
      console.log("REGISTER API RESPONSE:", response);

      alert("User Registered Successfully!");

      // Reset form
      setFormData({
       // user_name: "",
        password: "",
        role: "",
        email: "",
        mobile_no: "",
        bank_name: "",
        account_no: "",
        branch_name: "",
        ifsc_code: "",
        saving_current: "",
        gst: "",
        created_by: loggedInUser,
      });
    } catch (err) {
      console.error("ERROR REGISTERING USER:", err);
      alert("Registration failed. Check console.");
    }
  };

  return (
    <div className="ms-content-wrapper">
      <div className="row">
        <Breadcrumb pageprev="Profile" pagecurrent="Create User" />

        <div className="col-md-12">
          <div className="ms-panel">
            <div className="ms-panel-header">
              <h6>Create New User</h6>
            </div>

            <div className="ms-panel-body">
              <form onSubmit={handleSubmit}>
                
                <div className="row">
                {/*}  <div className="col-md-4 mb-3">
                    <label>Username *</label>
                    <input
                      type="text"
                      name="user_name"
                      className="form-control"
                      value={formData.user_name}
                      onChange={handleChange}
                      required
                    />
                  </div>*/}

                  

                  <div className="col-md-4 mb-3">
                    <label>Role *</label>
                    <select
                      name="role"
                      className="form-control"
                      value={formData.role}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Role</option>
                      <option value="Super Admin">Super Admin</option>
                      <option value="Manager">Manager</option>
                      <option value="Employee">Employee</option>
                    </select>

                    
                  </div>

                  <div className="col-md-4 mb-3">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      value={formData.email}
                      onChange={handleChange}
                      
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <label>Mobile No </label>
                    <input
                      type="text"
                      name="mobile_no"
                      className="form-control"
                      maxLength="10"
                      value={formData.mobile_no}
                      onChange={handleChange}
                      
                    />
                  </div>
                   <div className="col-md-4 mb-3">
                    <label>Bank Name</label>
                    <input
                      type="text"
                      name="bank_name"
                      className="form-control"
                      value={formData.bank_name}
                      onChange={handleChange}
                    />
                  </div>
                   <div className="col-md-4 mb-3">
                    <label>Account Number</label>
                    <input
                      type="text"
                      name="account_no"
                      className="form-control"
                      value={formData.account_no}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label>Branch Name</label>
                    <input
                      type="text"
                      name="branch_name"
                      className="form-control"
                      value={formData.branch_name}
                      onChange={handleChange}
                    />
                  </div>
                </div>

               
                <div className="row">
                 

                 

                  

                  <div className="col-md-4 mb-3">
                    <label>IFSC Code</label>
                    <input
                      type="text"
                      name="ifsc_code"
                      className="form-control"
                      value={formData.ifsc_code}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <label>Account Type</label>
                    <select
                      name="saving_current"
                      className="form-control"
                      value={formData.saving_current}
                      onChange={handleChange}
                    >
                      <option value="">Select Type</option>
                      <option value="Savings">Savings</option>
                      <option value="Current">Current</option>
                    </select>
                  </div>

                  {formData.saving_current === "Current" && (
                    <div className="col-md-4 mb-3">
                      <label>GST Number</label>
                      <input
                        type="text"
                        name="gst"
                        className="form-control"
                        value={formData.gst}
                        onChange={handleChange}
                      />
                    </div>
                  )}
                </div>

                {/* ---------------- Submit Button ---------------- */}
               <div style={{ display: "flex", justifyContent: "center", marginTop: "20px" }}>
  <button
    type="submit"
    className="btn btn-secondary"
   
  >
    Submit
  </button>
</div>

              </form>
            </div>
          </div>
        </div>
        <p>

        </p>
       {/*} <UserTable/>*/}
      </div>
    </div>
  );
}

export default RegisterUser;
