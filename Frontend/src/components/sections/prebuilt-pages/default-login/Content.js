import React, { useState ,useContext} from "react";
import { useNavigate } from "react-router-dom";
import { Form, InputGroup, Button } from "react-bootstrap";
import { LoginApi, send_otp_API, verify_otp_API ,getusernamebyUserApi} from "../../../api/endpoint";
import { UserContext } from '../../../../UserContext'
function Content() {
  const [validated, setValidated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();
 const { setUserName, setRole } = useContext(UserContext);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) {
      event.stopPropagation();
      setValidated(true);
      return;
    }
    setValidated(true);

    try {
      if (!otpSent) {
        const loginResponse = await LoginApi({ user_name: username, password });
        if (!loginResponse || loginResponse.length === 0) {
          alert("Invalid username or password");
          return;
        }

        const otpResponse = await send_otp_API(username);
        if (otpResponse?.data?.message) {
          setOtpSent(true);
          alert("OTP sent to your registered email.");
        } else {
          alert("Failed to send OTP.");
        }
        return;
      }

      // Verify OTP
      const verifyResponse = await verify_otp_API(username, otp);
      if (verifyResponse?.success) {
        const userDetails = await getusernamebyUserApi(username);
        if (userDetails?.data) {
          // ✅ Update context values
          setUserName(userDetails.data.user_name);
          setRole(userDetails.data.role);
        }
        navigate("/dashboard/web-analytics");
      } else {
        alert(verifyResponse?.error || "Invalid OTP.");
      }
    } catch (err) {
      console.error(err);
      alert("Error: " + JSON.stringify(err));
    }
  };

  return (
    <div className="ms-auth-col">
      <div className="ms-auth-form">
        <Form noValidate validated={validated} onSubmit={handleSubmit}>
          <h1>Login</h1>
          <p>Please enter login details</p>

          {/* USERNAME */}
          <Form.Group className="mb-3">
            <Form.Label>User Name</Form.Label>
            <InputGroup>
              <Form.Control
                required
                type="text"
                placeholder="Enter username"
                value={username}
                disabled={otpSent}
                onChange={(e) => setUsername(e.target.value)}
              />
            </InputGroup>
          </Form.Group>

          {/* PASSWORD (Hidden After OTP Sent) */}
          {!otpSent && (
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <InputGroup>
                <Form.Control
                  required
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </InputGroup>
            </Form.Group>
          )}

          {/* OTP FIELD */}
          {otpSent && (
            <Form.Group className="mb-3">
              <Form.Label>Enter OTP</Form.Label>
              <InputGroup>
                <Form.Control
                  required
                  type="text"
                  placeholder="6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </InputGroup>
            </Form.Group>
          )}

          {/* BUTTON */}
          <Button type="submit" className="mt-4 d-block w-100">
            {!otpSent ? "Verify Credentials & Send OTP" : "Verify OTP & Login"}
          </Button>
        </Form>
      </div>
    </div>
  );
}

export default Content;
