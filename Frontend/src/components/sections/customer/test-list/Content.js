import React, { useEffect, useState } from 'react'; 
import Breadcrumb from '../../../layouts/Breadcrumb';
import DataTable from 'react-data-table-component';
import { createTestApi,importTestMasterApi, getTestsApi, updateTestApi, deleteTestApi, getTestByIdApi } from '../../../api/endpoint';
import { Link } from 'react-router-dom';
import { FiPlus } from "react-icons/fi";
import './test.css';
import * as XLSX from "xlsx";
function TestList() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(false);
const [showModal, setShowModal] = useState(false);
const [excelFile, setExcelFile] = useState(null);

const [globalSearch, setGlobalSearch] = useState("");

const [formData, setFormData] = useState({
  test_name: "",
  test_code: "",
  remarks: "",
  category:"", sub_category:"",type:"",sample_type:""
});
const [isEditing, setIsEditing] = useState(false);
const [editId, setEditId] = useState(null);

  // 🔹 Pagination State
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalRows, setTotalRows] = useState(0);

  // 🔹 Search State
  const [search, setSearch] = useState("");

  const fetchData = () => {
    setLoading(true);
const finalSearch = globalSearch || search;

    getTestsApi(page, pageSize, finalSearch)
      .then(res => {
        let result = res.data?.results?.data || [];

        setTests(result);
        setTotalRows(res.data?.count || 0);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [page, search]);

;

  const columns = [
     { name: "Category", selector: row => row.category || "", sortable: true },

    { name: "Sub Category", selector: row => row.sub_category || "", sortable: true },

  { name: "Test Name", selector: row => row.test_name, sortable: true },
  { name: "Test Code", selector: row => row.test_code, sortable: true },
  { name: "Remarks", selector: row => row.remarks },
 { name: "Type", selector: row => row.type || "", sortable: true },
{ name: "Sample Type", selector: row => row.sample_type || "", sortable: true },

  {
    name: "Actions",
    cell: row => (
      <div data-tag="allowRowEvents" className="d-flex">

        {/* Edit Icon */}
        <i
          className="fas fa-edit ms-text-primary"
          style={{ cursor: "pointer", marginRight: "45px" }}
          onClick={() => handleEdit(row.id)}
        />

        {/* Delete Icon */}
        <i
          className="far fa-trash-alt ms-text-danger"
          style={{ cursor: "pointer", color:"#3366cc" }}
          onClick={() => handleDelete(row.id)}
        />

      </div>
    ),
    sortable: false
  }
];


  const handleDelete = async (id) => {
    if (!window.confirm("Confirm delete?")) return;
    await deleteTestApi(id);
    fetchData(); // Reload after delete
  };

 const handleEdit = async (id) => {
  try {
    const res = await getTestByIdApi(id);
    const data = res.data;

    setFormData({
      test_name: data.test_name,
      test_code: data.test_code,
      remarks: data.remarks || ""
    });

    setEditId(id);
    setIsEditing(true);
    setShowModal(true);

  } catch (err) {
    console.error(err);
  }
};
const handleImport = async () => {
  if (!excelFile) {
    alert("Please select an Excel file to import.");
    return;
  }

  const formData = new FormData();
  formData.append("file", excelFile);

  try {
    const res = await importTestMasterApi(formData);
    alert("Import Successful!");
    console.log(res.data);
    fetchData(); // refresh table
  } catch (err) {
    console.error(err);
    alert("Import Failed!");
  }
};

const handleSubmit = async () => {
  if (!formData.test_name || !formData.test_code) {
    alert("Test Name & Test Code are required");
    return;
  }

  try {
    if (isEditing) {
      await updateTestApi(editId, formData);
      alert("Test Updated Successfully!");
    } else {
      await createTestApi(formData);
      alert("Test Added Successfully!");
    }

    setShowModal(false);
    setFormData({ test_name: "", test_code: "", remarks: "" , category:"",sub_category:"",type:"",sample:""});
    setIsEditing(false);
    setEditId(null);
    fetchData();

  } catch (err) {
    console.error(err);
    alert("Operation failed!");
  }
};
const handleExport = () => {
  if (!tests || tests.length === 0) {
    alert("No data available to export!");
    return;
  }

  // Format data for Excel
  const exportData = tests.map(item => ({
    'Category':item.category,
     'Sub Category':item.sub_category,
    "Test Name": item.test_name,
    "Test Code": item.test_code,
    'Type':item.type,
    'Sample Type':item.sample_type,
    "Remarks": item.remarks || "",
  }));

  // Create worksheet
  const ws = XLSX.utils.json_to_sheet(exportData);

  // Create workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "TestMaster");

  // Save file
  XLSX.writeFile(wb, "TestMaster.xlsx");
};
useEffect(() => {
  const handleGlobalSearch = (event) => {
    const value = event.detail;
    setGlobalSearch(value);
    setPage(1);
  };

  window.addEventListener("globalSearch", handleGlobalSearch);

  return () => {
    window.removeEventListener("globalSearch", handleGlobalSearch);
  };
}, []);

  return (
    <div className="ms-content-wrapper">
      <div className="row">
        <Breadcrumb pageprev={'Test'} pagecurrent={'Test List'} />
        <div className="col-md-12">
          <div className="ms-panel">
            <div className="ms-panel-header d-flex justify-content-between">
              <h6>Test List</h6>
<div className="search-add-container-test">
              {/* 🔍 Search Input */}
              <input
                type="text"
                placeholder="Search Test..."
                className="search-input-test"
onChange={(e) => {
    setSearch(e.target.value);
    setPage(1);
  }}    />
              <i
  className="fas fa-plus-circle ms-text-primary"
  style={{ fontSize: "25px", marginLeft: "20px", cursor: "pointer" }}
  onClick={() => setShowModal(true)}
></i>
</div>
<div className="import-container">

  <label className="custom-file-upload">
   ⬆ <input
      type="file"
      accept=".xlsx, .xls"
      onChange={(e) => setExcelFile(e.target.files[0])}
    />
   
  </label>

  <button
    onClick={handleImport}
    className="btn-import"
  >
     Import
  </button>
 <button
  onClick={handleExport}  // ✅ Correct React syntax
  className="btn-import"
>
  Export
</button>

 

</div>

            </div>

            <div className="ms-panel-body">
              <div className="table-responsive">
                <DataTable
                  columns={columns}
                  data={tests}
                  progressPending={loading}
                  pagination
                  paginationServer   // 🔹 BACKEND PAGINATION
                  paginationTotalRows={totalRows}
                  onChangePage={(p) => setPage(p)}
                  highlightOnHover
                  striped
                   noHeader 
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
      </div>
     {showModal && (
  <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,0.5)" }}>
    <div className="modal-dialog">
     <div className="modal-content">

  <div className="modal-header">
    <h5 className="modal-title">{isEditing ? "Update Test" : "Add Test"}</h5>
    <button className="close" onClick={() => setShowModal(false)}>×</button>
  </div>

  <div className="modal-body">
 {/* ROW 2: Category & Sub Category */}
    <div className="row mt-3">
      <div className="col-md-4">
        <div className="form-group">
          <label>Category</label>
          <input
            className="form-control"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          />
        </div>
      </div>

      <div className="col-md-4">
        <div className="form-group">
          <label>Sub Category</label>
          <input
            className="form-control"
            value={formData.sub_category}
            onChange={(e) => setFormData({ ...formData, sub_category: e.target.value })}
          />
        </div>
      </div>
      <div className="col-md-4">
        <div className="form-group">
          <label>Type</label>
          <input
            className="form-control"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          />
        </div>
      </div>
    </div>

    {/* ROW 3: Type & Sample Type */}
   
    {/* ROW 1: Test Name & Test Code */}
    <div className="row">
      <div className="col-md-4">
        <div className="form-group">
          <label>Test Name*</label>
          <input
            className="form-control"
            value={formData.test_name}
            onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
          />
        </div>
      </div>

      <div className="col-md-4">
        <div className="form-group">
          <label>Test Code*</label>
          <input
            className="form-control"
            value={formData.test_code}
            onChange={(e) => setFormData({ ...formData, test_code: e.target.value })}
          />
        </div>
      </div>
       <div className="col-md-4">
        <div className="form-group">
          <label>Sample Type</label>
          <input
            className="form-control"
            value={formData.sample_type}
            onChange={(e) => setFormData({ ...formData, sample_type: e.target.value })}
          />
        </div>
      </div>
    </div>

    <div className="row mt-3">
      
 {/* ROW 4: Remarks (full width) */}
    <div className="col-md-4">
       <div className="form-group">
      <label>Remarks</label>
      <textarea
        className="form-control"
        value={formData.remarks}
        onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
      />
      </div>
    </div>
     
    </div>

   

  </div>

  <div className="modal-footer">
    <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
    <button className="btn btn-primary" onClick={handleSubmit}>
      {isEditing ? "Update" : "Save"}
    </button>
  </div>

</div>

    </div>
  </div>
)}

    </div>
  );
}

export default TestList;
