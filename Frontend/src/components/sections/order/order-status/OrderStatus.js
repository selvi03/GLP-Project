import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { FiDownload, FiUpload, FiPrinter } from "react-icons/fi";
import { getLabrecordApi, downloadGmailExcelApi,deleteLabrecordApi } from "../../../api/endpoint";
import './order.css';
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import AssignTechnicianForm from "./Assigntech";
import { FiEdit, FiTrash2 } from "react-icons/fi";

function OrderStatus() {
  const [orderData, setOrderData] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [totalRows, setTotalRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
 const [selectedOrderId, setSelectedOrderId] = useState(null); // <-- selected order

  const handleUpdate = (row) => {
    setSelectedOrderId(row.order_id); // <-- pass order_id to form
  };
const handleDelete = async (row) => {
  if (!window.confirm("Are you sure you want to delete this record?")) return;

  try {
    await deleteLabrecordApi(row.id);  // row.id MUST exist in your table data

    alert("Record deleted successfully!");

    fetchOrders(currentPage, searchText); // refresh table
  } catch (error) {
    console.error("Delete Error:", error);
    alert("Failed to delete record.");
  }
};

  // Columns defined in same file
  const NewColumns = [
    { name: "Order ID", selector: row => row.order_id || "", sortable: true , fixed: "left",
    minWidth: "150px"},
    { name: "Ack Date",
    minWidth: "150px", selector: row => row.order_ack_date ? row.order_ack_date.slice(0,10) : ""},
   { 
  name: "Patient Name",
  selector: row => row.patient_id__patient_name || "",
  minWidth: "180px",
  wrap: true,
  style: { whiteSpace: "normal" },
  resizable: true
},
 { name: "Sales Person", selector: row => row.technician_id__technician_name || "" ,minWidth: "150px",},
    { name: "Clinician", selector: row => row.clinician_id__doctor_name || "" ,minWidth: "150px",},
  { 
  name: "Test Name",
  selector: row => row.test_name || "",
  minWidth: "220px",
  wrap: true,
  style: { whiteSpace: "normal" },
  resizable: true
},
  { name: "Business Type", selector: row => row.business_type || "" },
    { name: "Payment Status", selector: row => row.payment_status || "" },
    { name: "Payment Received", selector: row => row.payment_received || "" },
    { name: "Sample Dispatch ", selector: row => row.sample_dispatch_date || "",minWidth: "150px", },
    { name: "Remarks", selector: row => row.remarks || "" },
    {
    name: "Actions",
    cell: row => (
      <div style={{ display: "flex", gap: "10px" }}>
        <FiEdit 
          className="fas fa-edit ms-text-primary"
          style={{ cursor: "pointer", marginRight: "45px" }}
    
          onClick={() => handleUpdate(row)} 
          size={18}
        />
       <FiTrash2 
  style={{ cursor: "pointer", color:"#3366cc" }}
  onClick={() => handleDelete(row)} 
  size={18}
/>

      </div>
    ),
    ignoreRowClick: true,
    allowOverflow: true,
    button: true,
    minWidth: "100px"
  }
  ];

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchOrders(1, searchText);
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, [searchText]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchOrders(page, searchText);
  };

  const fetchOrders = async (page = 1, search = "") => {
    try {
      const response = await getLabrecordApi(page, 10, search);
      console.log("TABLE DATA:", response.data.data);
      setOrderData(response.data.data);
      setTotalRows(response.data.count);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const handleFetchFromGmail = async () => {
    try {
      await downloadGmailExcelApi();
      fetchOrders();
      alert("✔ Gmail data uploaded successfully!");
    } catch (error) {
      console.error("Error syncing Gmail data:", error);
      alert("Failed to sync Gmail data.");
    }
  };

  const handlePrint = () => {
    if (!orderData || orderData.length === 0) return alert("No data available to print!");
    let tableHTML = `
      <html>
      <head>
        <title>Print Orders</title>
        <style>
          table { width:100%; border-collapse: collapse; font-size: 14px; }
          table, th, td { border:1px solid #333; padding:8px; text-align:left; color:black; }
          th { background:#f2f2f2; }
        </style>
      </head>
      <body>
        <h3>Order Status</h3>
        <table>
          <thead>
            <tr>${NewColumns.map(c => `<th>${c.name}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${orderData.map(row => `
              <tr>
                ${NewColumns.map(col => {
                  const value = typeof col.selector === "function" ? col.selector(row) : row[col.selector] ?? "";
                  return `<td>${value}</td>`;
                }).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </body>
      </html>
    `;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(tableHTML);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const handleExport = async () => {
    try {
      if (!orderData || orderData.length === 0) return alert("No data available to export!");
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Orders");
      sheet.addRow(NewColumns.map(col => col.name));
      orderData.forEach(row => {
        const rowData = NewColumns.map(col => typeof col.selector === "function" ? col.selector(row) : row[col.selector] ?? "");
        sheet.addRow(rowData);
      });
      sheet.columns.forEach(col => col.width = 20);
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), "orders_list.xlsx");
    } catch (error) {
      console.error("Excel Export Error:", error);
      alert("Failed to export Excel.");
    }
  };
useEffect(() => {
  const headers = document.querySelectorAll(".rdt_TableCol.resizable");

  headers.forEach((header, index) => {
    if (!header.querySelector(".resize-handle")) {
      const handle = document.createElement("div");
      handle.className = "resize-handle";
      header.appendChild(handle);

      let startX, startWidth;

      handle.addEventListener("mousedown", (e) => {
        e.preventDefault();
        startX = e.clientX;
        startWidth = header.offsetWidth;

        const onMouseMove = (eMove) => {
          const newWidth = startWidth + (eMove.clientX - startX);
          if (newWidth > 80) {
            header.style.width = newWidth + "px";

            // Resize all cells in this column
            document.querySelectorAll(
              `.rdt_TableCell:nth-child(${index + 1})`
            ).forEach((cell) => {
              cell.style.width = newWidth + "px";
            });
          }
        };

        const onMouseUp = () => {
          document.removeEventListener("mousemove", onMouseMove);
          document.removeEventListener("mouseup", onMouseUp);
        };

        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      });
    }
  });
}, [orderData]);

NewColumns.forEach(col => {
  if (col.resizable) {
    col.className = "resizable";
  }
});

  return (
    <div className="col-md-12">
      <div className="ms-panel">
        <AssignTechnicianForm selectedOrderId={selectedOrderId} setSelectedOrderId={setSelectedOrderId}  refreshOrders={fetchOrders}/>
        <div className="ms-panel-header">
          <h6>Orders Status</h6>
        </div>
        <div className="ms-panel-body">
          <div className="d-flex justify-content-end mb-3 icon-group">
            <input
              style={{marginTop:'5px'}}
              type="text"
              className="form-control w-25"
              placeholder="Search orders..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
           {/*} <div className="icon-btn bg-success text-white" title="Import Gmail Data" onClick={handleFetchFromGmail}>
              <FiDownload size={20} />
            </div>*/}
            <div   className="icon-btn bg-warning text-white"
   style={{background:'linear-gradient(to bottom left, #00ffff 0%, #33cccc 89%)'}}
  title="Export Table Data" onClick={handleExport}>
              <FiUpload size={20} />
            </div>
            <div   className="icon-btn"
    style={{color:"white",background:"linear-gradient(to bottom left, #006600 0%, #0066cc 89%)"}}
 title="Print Table" onClick={handlePrint}>
              <FiPrinter size={20} />
            </div>
          </div>
<div className="table-wrapper">
          <DataTable
  columns={NewColumns}
  data={orderData}
  pagination
  responsive
  highlightOnHover
  striped
   noHeader 
    overflowX="auto"  
    fixedHeader
  fixedHeaderScrollHeight="500px"
  direction="ltr"   
              customStyles={{
      table: {
        style: {
          backgroundColor: "#9cefee",
        },
      },
      headRow: {
        style: {
          backgroundColor: "#9cefee",
        },
      },
      rows: {
        style: {
          backgroundColor: "#9cefee",
        },
      },
    }}
/>
</div>
        </div>
      </div>
    </div>
  );
}

export default OrderStatus;
