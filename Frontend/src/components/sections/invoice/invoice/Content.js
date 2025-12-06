import React, { useState, useEffect, useRef } from "react";
import Breadcrumb from "../../../layouts/Breadcrumb";
import { Button } from "react-bootstrap";
import { createInvoiceApi, getInvoiceInputApi, getOrdersApi } from "../../../api/endpoint";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import logo from "../../../../assets/img/dashboard/logo.jpeg";

function Content() {
  const [formData, setFormData] = useState({
    order_id: "",
    invoice_amount: "",
    received_amount: "",
    payment_mode: "",
    bill_to: "",
    account_name: "",
  });

  const [orders, setOrders] = useState([]);
  const [useCustomOrderInput, setUseCustomOrderInput] = useState(false); // NEW

useEffect(() => {
  getOrdersApi()
    .then((res) => {
      console.log("Orders API response:", res.data); // <-- log the response
      setOrders(res.data || []);  
    })
    .catch((err) => console.log("Orders API error:", err));
}, []);


  const [invoiceData, setInvoiceData] = useState(null);
  const invoiceRef = useRef();

  useEffect(() => {
    getInvoiceInputApi()
      .then((res) => {
        setFormData((prev) => ({
          ...prev,
          invoice_amount: res.data.invoice_amount || "",
          received_amount: res.data.received_amount || "",
          payment_mode: res.data.payment_mode || "",
          bill_to: res.data.bill_to || "",
          account_name: res.data.account_name || "",
        }));
      })
      .catch((err) => console.log(err));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitInvoice = () => {
    createInvoiceApi(formData)
      .then((res) => setInvoiceData(res.data))
      .catch((err) => console.log(err));
  };

  const generatePDF = () => {
    html2canvas(invoiceRef.current, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`invoice_${invoiceData?.invoice_no || "preview"}.pdf`);
    });
  };
 const toggleOrderInput = () => {
    setUseCustomOrderInput((prev) => !prev);
    setFormData({ ...formData, order_id: "" }); // reset field on toggle
  };
  return (
    <div className="ms-content-wrapper">
      <div className="row">
        <Breadcrumb pageprev={"Invoice"} pagecurrent={"Invoice"} />
        <div className="col-md-12">
          <div className="ms-panel">
            <div className="ms-panel-header header-mini d-flex justify-content-between">
              <h6>Invoice</h6>
              <h6>{invoiceData ? invoiceData.invoice_no : "—"}</h6>
            </div>

            <div className="ms-panel-body">
              <h4>Enter Invoice Details</h4>
<div className="row">
                {/* Toggle Button */}
               <div className="col-md-12 mb-2 d-flex justify-content-end">
  <Button
    onClick={toggleOrderInput}
    style={{
      width: "35px",
      height: "35px",
      borderRadius: "50%",
      fontSize: "22px",
      padding: 0,
      textAlign: "center"
    }}
  >
    {useCustomOrderInput ? "-" : "+"}
  </Button>
</div>


                {/* Order ID field */}
                <div className="col-md-4 mb-2">
                  <label>Order ID</label>
                  {useCustomOrderInput ? (
                    <input
                      type="text"
                      name="order_id"
                      className="form-control"
                      value={formData.order_id}
                      onChange={handleChange}
                      placeholder="Enter Order ID"
                    />
                  ) : (
                    <select
                      name="order_id"
                      className="form-control"
                      value={formData.order_id}
                      onChange={handleChange}
                    >
                      <option value="">Select Order</option>
                      {orders.map((order, index) => (
                        <option key={index} value={order.order_id}>
                          {order.order_id}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

        {/* Other form fields */}
        {Object.keys(formData).map((key) =>
          key !== "order_id" ? (
            <div className="col-md-4 mb-2" key={key}>
              <label>{key.replace("_", " ").toUpperCase()}</label>
              <input
                type={key.includes("amount") ? "number" : "text"}
                name={key}
                className="form-control"
                value={formData[key]}
                onChange={handleChange}
              />
            </div>
          ) : null
        )}
      </div>

              <Button className="mt-3" onClick={submitInvoice}>
                Generate Invoice
              </Button>

              <hr />

              {invoiceData && (
                <div
                  ref={invoiceRef}
                  style={{
                    padding: "20px",
                    fontFamily: "Arial, sans-serif",
                    backgroundColor: "#fff",
                    color: "#000",
                  }}
                >
                  {/* HEADER */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" ,fontFamily: "'Lora', serif" }}>
                    <div>
                      <h2 style={{ margin: 0 }}>GENELIFE PLUS</h2>
                      <p style={{ margin: 0 }}>AUTHORIZED COLLECTOR FOR MEDGENOME LABS LTD.</p>
                      <p style={{ margin: "2px 0" }}>Phone no.: 7639393689</p>
                      <p style={{ margin: "2px 0" }}>Email: genelifeplus@gmail.com</p>
                      <p style={{ margin: "2px 0" }}>GSTIN: 33FRGPS4137A1Z0</p>
                    </div>
                    <img src={logo} alt="Logo" style={{ width: "350px" }} />
                  </div>

                  <h3 style={{ textAlign: "right", margin: "20px 0", color: "#4a6cf7" }}>PAYMENT RECEIPT</h3>

                  {/* BILL TO & INVOICE DETAILS */}
                 <table style={{ width: "100%", marginBottom: "10px", borderCollapse: "collapse" }}>
  <tbody>
    <tr style={{ backgroundColor: "#b19cd9", padding: "5px", color: "#fff" }}>
     
      <th style={{ padding: "5px 10px", verticalAlign: "top" }}>
        <strong >Bill To:</strong>
        
      </th>
      <th style={{width:"350px"}}></th>
      <th style={{ padding: "5px 10px", verticalAlign: "top" }}>
        <strong >Invoice Details:</strong>
      
      </th>


      {/* Invoice Details */}
      
    </tr>
    <tr>
        <td><p style={{ margin: "5px 0" }}>{invoiceData.bill_to}</p></td>
        <td style={{width:"350px"}}></td>
        <td style={{ padding: "5px 10px", verticalAlign: "top" }}>
         <p style={{ margin: "5px 0" }}>Invoice No: {invoiceData.invoice_no}</p>
        <p style={{ margin: "5px 0" }}>Date: {invoiceData.payment_received_date}</p>
      </td>
    </tr>
  </tbody>
</table>



                  {/* TABLE */}
                  <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
                    <thead>
                      <tr style={{ backgroundColor: "#00bfff", color: "#fff", textAlign: "left" }}>
                        <th style={{ border: "1px solid #ddd", padding: "8px" }}>#</th>
                        <th style={{ border: "1px solid #ddd", padding: "8px" }}>Patient Name</th>
                        <th style={{ border: "1px solid #ddd", padding: "8px" }}>Test Name</th>
                        <th style={{ border: "1px solid #ddd", padding: "8px" }}>Test Price</th>
                        <th style={{ border: "1px solid #ddd", padding: "8px" }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ border: "1px solid #ddd", padding: "8px" }}>1</td>
                        <td style={{ border: "1px solid #ddd", padding: "8px" }}>{invoiceData.patient_name}</td>
                        <td style={{ border: "1px solid #ddd", padding: "8px" }}>{invoiceData.test_name}</td>
                        <td style={{ border: "1px solid #ddd", padding: "8px" }}>{invoiceData.invoice_amount}</td>
                        <td style={{ border: "1px solid #ddd", padding: "8px" }}>{invoiceData.received_amount}</td>
                      </tr>
                    </tbody>
                  </table>

                  <Button className="mt-3" onClick={generatePDF}>
                    Download PDF
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Content;
