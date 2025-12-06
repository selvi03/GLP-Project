import React, { useState, Fragment } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Form, InputGroup, Button, Modal } from "react-bootstrap";
import { LoginApi } from "../../../api/endpoint"; // your API function

function Content() {
  const [validated, setValidated] = useState(false);
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.checkValidity() === false) {
      event.stopPropagation();
      setValidated(true);
      return;
    }

    setValidated(true);

  try {
  const response = await LoginApi({
    user_name: email,
    password: password
  });

  console.log("LOGIN RESPONSE:", response);

  if (response && response.length > 0) {
    const user = response[0];

    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("user_name", user.user_name);
    localStorage.setItem("user_role", user.role);

    navigate("/dashboard/web-analytics");
}
 else {
    alert("Invalid username or password");
  }
} catch (err) {
  console.error(err);
  alert("Login error: " + JSON.stringify(err?.response?.data || err));
}

  };

  return (
   
        <div className="ms-auth-col">
          <div className="ms-auth-form">
            <Form noValidate validated={validated} onSubmit={handleSubmit}>
              <h1>Login to Account</h1>
              <p>Please enter your username and password to continue</p>

              <Form.Group className="mb-3" controlId="validationCustom01">
                <Form.Label>User Name</Form.Label>
                <InputGroup>
                  <Form.Control
                    required
                    type="text"
                    placeholder="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Form.Control.Feedback type="invalid">
                    Please provide a valid username.
                  </Form.Control.Feedback>
                </InputGroup>
              </Form.Group>

              <Form.Group className="mb-2" controlId="validationCustom02">
                <Form.Label>Password</Form.Label>
                <InputGroup>
                  <Form.Control
                    required
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Form.Control.Feedback type="invalid">
                    Please provide a password.
                  </Form.Control.Feedback>
                </InputGroup>
              </Form.Group>

              <Form.Group controlId="validationCustom03">
                <Form.Label className="ms-checkbox-wrap">
                  <input className="form-check-input" type="checkbox" defaultValue />
                  <i className="ms-checkbox-check" />
                </Form.Label>
                <span> Remember Password </span>
                <Form.Label className="d-block mt-3">
                  <Link to="#" className="btn-link" onClick={handleShow}>
                    Forgot Password?
                  </Link>
                </Form.Label>
              </Form.Group>

              <Button type="submit" className="mt-4 d-block w-100">
                Sign In
              </Button>

              {/* Social login buttons and register link remain same */}
            </Form>

            {/* Modal remains same */}
            <Modal show={show} className="modal-min" onHide={handleClose} centered>
              <Modal.Body className="text-center">
                <Fragment>
                  <button type="button" className="close" onClick={handleClose}>
                    <span aria-hidden="true">×</span>
                  </button>
                  <i className="flaticon-secure-shield d-block" />
                  <h1>Forgot Password?</h1>
                  <p> Enter your email to recover your password </p>
                  <form>
                    <div className="ms-form-group has-icon">
                      <input
                        type="text"
                        placeholder="Email Address"
                        className="form-control"
                        name="forgot-password"
                      />
                      <i className="material-icons">email</i>
                    </div>
                    <button type="submit" className="btn btn-primary shadow-none">
                      Reset Password
                    </button>
                  </form>
                </Fragment>
              </Modal.Body>
            </Modal>
          </div>
        </div>
     
 
  );
}

export default Content;
