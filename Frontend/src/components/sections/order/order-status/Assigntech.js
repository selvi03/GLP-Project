import React, { useEffect, useState } from "react";
import {
  getOrdersApi,
  getTechniciansApi,
  getLab_recordByIdApi,
  getclinicianApi,
  getClinicianByOrderIdApi,
  assignTechnicianApi,
  getTestDropdownApi
} from "../../../api/endpoint";

const AssignTechnicianForm = ({ selectedOrderId, setSelectedOrderId, refreshOrders }) => {
  const [orders, setOrders] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [testList, setTestList] = useState([]);

  // Track dropdown selection locally, synced with parent prop
  const [selectedOrder, setSelectedOrder] = useState(selectedOrderId || "");
const [formData, setFormData] = useState({
  order_id: "",
  technician_id: "",
  clinician_id: "",
  business_type: "",
  category: "",
  order_ack_date: "",
  sample_dispatch_date: "",
  test_name: "",
  payment_status: "PENDING",
  payment_received: "",
  tid_last6_digit: "",
  date_of_transaction: "",
  pheblo_service: false,
  glp_charges: "",
  pheblo_charges: "",
  payout_amount: "",
  payout_status: "PENDING",
  date_of_payout_transferred: "",
  hard_copy_update: false
});

  // Sync local dropdown with parent prop whenever it changes
  useEffect(() => {
    if (selectedOrderId) setSelectedOrder(selectedOrderId);
  }, [selectedOrderId]);

  // Load dropdowns
  useEffect(() => {
    getOrdersApi().then(res => setOrders(res.data));
    getTechniciansApi().then(res => setTechnicians(res.data.data));
    getclinicianApi().then(res => setHospitals(res.data.data));
    getTestDropdownApi().then(res => setTestList(res.data.data));
  }, []);

  // Fetch order data whenever selectedOrder changes
  useEffect(() => {
    if (!selectedOrder) {
      // Clear form if nothing selected
      setFormData({
        order_id: "",
        technician_id: "",
        clinician_id: "",
        business_type: "",
        category: "",
        order_ack_date: "",
        sample_dispatch_date: "",
        test_name: "",
         payment_status: "PENDING",
    payment_received: "",
    tid_last6_digit: "",
    date_of_transaction: "",
    pheblo_service: false,
    glp_charges: "",
    pheblo_charges: "",
    payout_amount: "",
    payout_status: "PENDING",
    date_of_payout_transferred: "",
    hard_copy_update: false
      });
      setHospitals([]);
      return;
    }

    const fetchOrderData = async () => {
      try {
        const res = await getLab_recordByIdApi(selectedOrder);
        const data = res.data;

        if (data) {
  setFormData({
    order_id: data.order_id || "",
    technician_id: data.technician_id || "",
    clinician_id: data.clinician_id || "",
    business_type: data.business_type || "",
    category: data.category_of_collection || "",
    order_ack_date: data.order_ack_date ? data.order_ack_date.slice(0,16) : "",
    sample_dispatch_date: data.sample_dispatch_date ? data.sample_dispatch_date.slice(0,16) : "",
    test_name: data.test_name || "",
    payment_status: data.payment_status || "PENDING",
    payment_received: data.payment_received || "",
    tid_last6_digit: data.tid_last6_digit || "",
    date_of_transaction: data.date_of_transaction ? data.date_of_transaction.slice(0,16) : "",
    pheblo_service: data.pheblo_service || false,
    glp_charges: data.glp_charges || "",
    pheblo_charges: data.pheblo_charges || "",
    payout_amount: data.payout_amount || "",
    payout_status: data.payout_status || "PENDING",
    date_of_payout_transferred: data.date_of_payout_transferred ? data.date_of_payout_transferred.slice(0,16) : "",
    hard_copy_update: data.hard_copy_update || false
  });



          const clinicianRes = await getClinicianByOrderIdApi(selectedOrder);
          setHospitals(clinicianRes.data.data || []);
        } else {
          // No data for this order → clear other fields
          setFormData({
            order_id: selectedOrder,
            technician_id: "",
            clinician_id: "",
            business_type: "",
            category: "",
            order_ack_date: "",
            sample_dispatch_date: "",
            test_name: "",
             payment_status: "PENDING",
    payment_received: "",
    tid_last6_digit: "",
    date_of_transaction: "",
    pheblo_service: false,
    glp_charges: "",
    pheblo_charges: "",
    payout_amount: "",
    payout_status: "PENDING",
    date_of_payout_transferred: "",
    hard_copy_update: false
          });
          setHospitals([]);
        }
      } catch (err) {
        console.error("Failed to fetch order", err);
      }
    };

    fetchOrderData();
  }, [selectedOrder]);

  // Dropdown change
  const handleOrderChange = (e) => {
    const orderId = e.target.value;
    setSelectedOrder(orderId);
    if (setSelectedOrderId) setSelectedOrderId(orderId); // sync to parent
  };

 const handleChange = (e) => {
  let value = e.target.value;
  if (e.target.name === "pheblo_service" || e.target.name === "hard_copy_update") {
    value = value === 'true';
  }
  setFormData({ ...formData, [e.target.name]: value });
};
const handleSubmit = async (e) => {
  e.preventDefault();

  // Convert empty strings to null for nullable fields
  const payload = {
    ...formData,
     ...(formData.order_id ? { order_id: formData.order_id } : {}),
    category_of_collection: formData.category || null, // match model field
    pheblo_service: formData.pheblo_service === 'true' || formData.pheblo_service === true,
    hard_copy_update: formData.hard_copy_update === 'true' || formData.hard_copy_update === true,
    order_ack_date: formData.order_ack_date || null,
    sample_dispatch_date: formData.sample_dispatch_date || null,
    date_of_transaction: formData.date_of_transaction || null,
    date_of_payout_transferred: formData.date_of_payout_transferred || null,
    payment_received: formData.payment_received || null,
    glp_charges: formData.glp_charges || null,
    pheblo_charges: formData.pheblo_charges || null,
    payout_amount: formData.payout_amount || null,
    payment_status: formData.payment_status || "Pending",
    payout_status: formData.payout_status || "Pending"
  };

  try {
    await assignTechnicianApi(payload);
    alert("✔ Technician Assigned Successfully!");
    if (refreshOrders) refreshOrders();

    // Reset form and dropdown
    setFormData({
      order_id: "",
      technician_id: "",
      clinician_id: "",
      business_type: "",
      category: "",
      order_ack_date: null,
      sample_dispatch_date: null,
      test_name: "",
      payment_status: "Pending",
      payment_received: null,
      tid_last6_digit: "",
      date_of_transaction: null,
      pheblo_service: false,
      glp_charges: null,
      pheblo_charges: null,
      payout_amount: null,
      payout_status: "Pending",
      date_of_payout_transferred: null,
      hard_copy_update: false
    });

    setSelectedOrder("");
    if (setSelectedOrderId) setSelectedOrderId(null);

  } catch (err) {
    console.error(err);
    alert("❌ Failed to assign technician");
  }
};

 const handleClear = () => {
  setFormData({
    order_id: "",
    technician_id: "",
    clinician_id: "",
    business_type: "",
    category: "",
    order_ack_date: "",
    sample_dispatch_date: "",
    test_name: "",
    payment_status: "PENDING",
    payment_received: "",
    tid_last6_digit: "",
    date_of_transaction: "",
    pheblo_service: false,
    glp_charges: "",
    pheblo_charges: "",
    payout_amount: "",
    payout_status: "PENDING",
    date_of_payout_transferred: "",
    hard_copy_update: false
  });
  setSelectedOrder("");
  if (setSelectedOrderId) setSelectedOrderId(null);
  setHospitals([]);
};


  return (
    <div className="ms-panel mt-4">
  <div className="ms-panel-header">
    <h6>Update Order Status</h6>
  </div>
  <div className="ms-panel-body">
    <form onSubmit={handleSubmit}>
      
      {/* Row 1: Order ID, Technician, Hospital/Clinician */}
      <div className="row mt-3">
        <div className="col-md-4">
          <label>Order ID</label>
          <select
            className="form-control"
            name="order_id"
            value={selectedOrder}
            onChange={handleOrderChange}
          >
            <option value="">Select Order</option>
            {orders.map(o => (
              <option key={o.order_id} value={o.order_id}>{o.order_id}</option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label>Sales Person Name</label>
          <select
            className="form-control"
            name="technician_id"
            value={formData.technician_id}
            onChange={handleChange}
          >
            <option value="">Select Sales Person</option>
            {technicians.map(t => (
              <option key={t.id} value={t.id}>{t.technician_name} ({t.mobile_no})</option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label>Hospital / Clinician</label>
          <select
            className="form-control"
            name="clinician_id"
            value={formData.clinician_id}
            onChange={handleChange}
          >
            <option value="">Select Hospital</option>
            {hospitals.map(h => (
              <option key={h.id} value={h.id}>{h.hospital_name} - {h.doctor_name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Test, Business Type, Category */}
      <div className="row mt-3">
        <div className="col-md-4">
          <label>Test Code Name</label>
          <select
            className="form-control"
            name="test_name"
            value={formData.test_name}
            onChange={handleChange}
          >
            <option value="">Select Test</option>
            {testList.map(t => (
              <option key={t.id} value={t.label}>{t.label}</option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label>Business Type</label>
          <select
            className="form-control"
            name="business_type"
            value={formData.business_type}
            onChange={handleChange}
          >
            <option value="">Select Type</option>
            <option value="B2B">B2B</option>
            <option value="B2C">B2C</option>
            <option value="Routine">Routine</option>
            <option value="MOU">MOU</option>
          </select>
        </div>

        <div className="col-md-4">
          <label>Category</label>
          <select
            className="form-control"
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="">Select Category</option>
            <option value="GLP">GLP</option>
            <option value="NON-GLP">NON-GLP</option>
            <option value="Routine">Routine</option>
          </select>
        </div>
      </div>

      {/* Row 3: Order Ack Date, Sample Dispatch Date, Payment Status */}
      <div className="row mt-3">
        <div className="col-md-4">
          <label>Order Acknowledgement Date</label>
          <input
            type="datetime-local"
            className="form-control"
            name="order_ack_date"
            value={formData.order_ack_date}
            onChange={handleChange}
          />
        </div>

        <div className="col-md-4">
          <label>Sample Dispatch Date</label>
          <input
            type="datetime-local"
            className="form-control"
            name="sample_dispatch_date"
            value={formData.sample_dispatch_date}
            onChange={handleChange}
          />
        </div>

        <div className="col-md-4">
          <label>Payment Status</label>
          <select
            className="form-control"
            name="payment_status"
            value={formData.payment_status}
            onChange={handleChange}
          >
            <option value="Pending">Pending</option>
            <option value="Received">Received</option>
             <option value="B2B">B2B</option>
          </select>
        </div>
      </div>

      {/* Row 4: Payment Received, TID Last 6, Date of Transaction */}
      <div className="row mt-3">
        <div className="col-md-4">
          <label>Payment Received</label>
          <input
            type="number"
            className="form-control"
            name="payment_received"
            value={formData.payment_received}
            onChange={handleChange}
          />
        </div>

        <div className="col-md-4">
          <label>TID Last 6 Digits</label>
          <input
            type="text"
            className="form-control"
            name="tid_last6_digit"
            value={formData.tid_last6_digit}
            onChange={handleChange}
          />
        </div>

        <div className="col-md-4">
          <label>Date of Transaction</label>
          <input
            type="datetime-local"
            className="form-control"
            name="date_of_transaction"
            value={formData.date_of_transaction}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Row 5: Pheblo Service, GLP Charges, Pheblo Charges */}
      <div className="row mt-3">
        <div className="col-md-4">
          <label>Pheblo Service</label>
          <select
            className="form-control"
            name="pheblo_service"
            value={formData.pheblo_service}
            onChange={handleChange}
          >
            <option value={false}>No</option>
            <option value={true}>Yes</option>
          </select>
        </div>

        <div className="col-md-4">
          <label>GLP Charges</label>
          <input
            type="number"
            className="form-control"
            name="glp_charges"
            value={formData.glp_charges}
            onChange={handleChange}
          />
        </div>

        <div className="col-md-4">
          <label>Pheblo Charges</label>
          <input
            type="number"
            className="form-control"
            name="pheblo_charges"
            value={formData.pheblo_charges}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Row 6: Payout Amount, Payout Status, Date of Payout Transferred */}
      <div className="row mt-3">
        <div className="col-md-4">
          <label>Payout Amount</label>
          <input
            type="number"
            className="form-control"
            name="payout_amount"
            value={formData.payout_amount}
            onChange={handleChange}
          />
        </div>

        <div className="col-md-4">
          <label>Payout Status</label>
          <select
            className="form-control"
            name="payout_status"
            value={formData.payout_status}
            onChange={handleChange}
          >
           <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
             <option value="Failed">Failed</option>
          </select>
        </div>

        <div className="col-md-4">
          <label>Date of Payout Transferred</label>
          <input
            type="datetime-local"
            className="form-control"
            name="date_of_payout_transferred"
            value={formData.date_of_payout_transferred}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Row 7: Hard Copy Update */}
      <div className="row mt-3">
        <div className="col-md-4">
          <label>Hard Copy Update</label>
          <select
            className="form-control"
            name="hard_copy_update"
            value={formData.hard_copy_update}
            onChange={handleChange}
          >
            <option value={false}>No</option>
            <option value={true}>Yes</option>
          </select>
        </div>
      </div>

      {/* Submit + Clear Buttons */}
      <div className="mt-4 d-flex justify-content-between">
        <button type="button" className="btn btn-secondary" onClick={handleClear}>Clear All</button>
        <button type="submit" className="btn btn-primary">Submit</button>
      </div>

    </form>
  </div>
</div>

  );
};

export default AssignTechnicianForm;
