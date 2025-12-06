import React, { useEffect, useState,Fragment } from "react";
import { useParams,useNavigate } from "react-router-dom";
import { getHospitalApi, updateHospitalApi } from "../../api/endpoint";
import { Form, Col, InputGroup, Button } from 'react-bootstrap';
const HospitalDetail = () => {
  const { id } = useParams(); // 👈 Get ID from URL
  console.log("id",id)
  const navigate = useNavigate();

  const [hospital, setHospital] = useState({
    hospital_name: "",
    doctor_name: "",
    mobile_no: "",
    email_id: "",
    city: "",
    location: "",
    bank_name: "",
    account_no: "",
    branch_name: "",
    ifsc_code: "",
    saving_current: "",
    gst: "",
    image: null
  });
const [validated, setValidated] = useState(false);

  // 🔹 Fetch data by ID
  useEffect(() => {
    fetchHospital();
  }, []);

 const fetchHospital = async () => {
  try {
    console.log("Fetching hospital with ID:", id); // Print the ID
    const res = await getHospitalApi(id); // pass id to API
    console.log("API Response:", res);     // Print the full response
    setHospital(res.data);                 // save response to state
    console.log("Hospital state updated:", res.data); // Print updated state
  } catch (err) {
    console.error("Error fetching hospital:", err);
  }
};

const handleChange = (e) => {
  const { name, value, files } = e.target;
  setHospital({ 
    ...hospital, 
    [name]: files ? files[0] : value // keep uploaded file as File
  });
};

const handleSubmit = async (e) => {
  e.preventDefault();

  const formData = new FormData();

  // Append all fields
  Object.keys(hospital).forEach(key => {
    if (key === "image") {
      // Only append if the user uploaded a new file
      if (hospital.image instanceof File) {
        formData.append(key, hospital.image);
      }
    } else {
      formData.append(key, hospital[key] || "");
    }
  });

  try {
    console.log("FormData before sending:");
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    await updateHospitalApi(id, formData);
    alert("Hospital Updated Successfully!");
    navigate('/add-hospital/')
  } catch (err) {
    console.error("Update failed:", err);
  }
};



 return (
   <Fragment>
     <div className="col-xl-12 col-md-12">
       <div className="ms-panel ms-panel-fh">
         <div className="ms-panel-body">
           <Form
             noValidate
            // validated={validated}
             className="needs-validation clearfix"
             onSubmit={handleSubmit}
           >
             <Form.Row>
 
               {/* Hospital Name */}
              <Form.Group as={Col} md="4" controlId="hospitalName">
  <Form.Label>Hospital Name</Form.Label>
  <InputGroup>
    <Form.Control
      required
      type="text"
      name="hospital_name"
      placeholder="Enter Hospital Name"
      value={hospital.hospital_name}   // 👈 bind to state
      onChange={handleChange}          // 👈 handle updates
    />
    <Form.Control.Feedback type="invalid">Hospital Name is required</Form.Control.Feedback>
  </InputGroup>
</Form.Group>

<Form.Group as={Col} md="4" controlId="doctorName">
  <Form.Label>Doctor Name</Form.Label>
  <InputGroup>
    <Form.Control
      required
      type="text"
      name="doctor_name"
      placeholder="Enter Doctor Name"
      value={hospital.doctor_name || ""} // handle null values
      onChange={handleChange}
    />
    <Form.Control.Feedback type="invalid">Doctor Name is required</Form.Control.Feedback>
  </InputGroup>
</Form.Group>

<Form.Group as={Col} md="4" controlId="mobileNo">
  <Form.Label>Mobile Number</Form.Label>
  <InputGroup>
    <Form.Control
      type="text"
      name="mobile_no"
      placeholder="Mobile Number"
      value={hospital.mobile_no || ""}
      onChange={handleChange}
    />
  </InputGroup>
</Form.Group>

               {/* Email */}
               <Form.Group as={Col} md="4" controlId="email">
                 <Form.Label>Email</Form.Label>
                 <InputGroup>
                   <Form.Control type="email" name="email_id" value={hospital.email_id || ""} placeholder="Email" />
                 </InputGroup>
               </Form.Group>
 
               {/* City */}
               <Form.Group as={Col} md="4" controlId="city">
                 <Form.Label>City</Form.Label>
                 <InputGroup>
                   <Form.Control type="text" name="city"value={hospital.city || ""} placeholder="City" />
                 </InputGroup>
               </Form.Group>
 
               {/* Location (Full Width) */}
              <Form.Group as={Col} md="4" controlId="location">
   <Form.Label>Location</Form.Label>
   <InputGroup>
     <Form.Control
       as="textarea"
       name="location"
       rows={3}
       value={hospital.location || ""}
       placeholder="Enter Full Address"
     />
   </InputGroup>
 </Form.Group>
 
 
               {/* Bank Name */}
               <Form.Group as={Col} md="4">
                 <Form.Label>Bank Name</Form.Label>
                 <Form.Control type="text" value={hospital.bank_name || ""} name="bank_name" placeholder="Bank Name" />
               </Form.Group>
 
               {/* Account No */}
               <Form.Group as={Col} md="4">
                 <Form.Label>Account Number</Form.Label>
                 <Form.Control type="text" name="account_no" value={hospital.account_no || ""} placeholder="Account Number" />
               </Form.Group>
 
               {/* Branch Name */}
               <Form.Group as={Col} md="4">
                 <Form.Label>Branch Name</Form.Label>
                 <Form.Control type="text" name="branch_name" value={hospital.branch_name || ""} placeholder="Branch Name" />
               </Form.Group>
 
               {/* IFSC Code */}
               <Form.Group as={Col} md="4">
                 <Form.Label>IFSC Code</Form.Label>
                 <Form.Control type="text"  value={hospital.ifsc_code || ""}name="ifsc_code" placeholder="IFSC Code" />
               </Form.Group>
 
               {/* Saving or Current */}
               <Form.Group as={Col} md="4">
                 <Form.Label>Account Type</Form.Label>
                 <Form.Control as="select" 
                 value={hospital.saving_current || ""}name="saving_current">
                   <option value="">-- Select --</option>
                   <option>SAVINGS</option>
                   <option>CURRENT</option>
                 </Form.Control>
               </Form.Group>
 
               {/* GST */}
               <Form.Group as={Col} md="4">
                 <Form.Label>GST Number</Form.Label>
                 <Form.Control type="text" name="gst" value={hospital.gst || ""} placeholder="GST Number" />
               </Form.Group>
 
               {/* Upload Image (Full) */}
               <Form.Group as={Col} md="12">
                 <Form.Label>Upload Hospital Logo</Form.Label>
                 <InputGroup>
          <Form.File
  name="image"
  label="Choose file..."
  custom
  onChange={handleChange}
/>
{hospital.image && !(hospital.image instanceof File) && (
  <img
    src={`data:image/png;base64,${hospital.image}`} 
    alt="Hospital Logo" 
    style={{width: "100px", marginBottom: "10px"}}
  />
)}

        </InputGroup>
               </Form.Group>
 
               {/* Buttons (Right Align Full Row) */}
               <Form.Group as={Col} md="12" className="m-0 text-right">
                 <Button type="submit" className="btn btn-primary">Save</Button>
               </Form.Group>
 
             </Form.Row>
           </Form>
         </div>
       </div>
     </div>
   </Fragment>
 );
};

export default HospitalDetail;
