import React, { useCallback,useContext } from "react";
import { Link } from "react-router-dom";
import { Dropdown, NavLink } from "react-bootstrap";
import Scrollbar from "react-perfect-scrollbar";
import { LogoutApi } from "../api/endpoint";
import logo from "../../assets/img/dashboard/logo.jpeg";
import { UserContext } from "../../UserContext";
function Topbar() {
 const { userName, role } = useContext(UserContext);

  // Toggle Left Navigation
  const navToggle = useCallback(() => {
    const body = document.getElementById("body");
    const sideNav = document.getElementById("ms-side-nav");
    const overlay = document.getElementById("overlayleft");

    if (body) body.classList.toggle("ms-aside-left-open");
    if (sideNav) sideNav.classList.toggle("ms-aside-open");
    if (overlay) overlay.classList.toggle("d-block");
  }, []);

  // Toggle Top Options
  const optionsToggle = useCallback(() => {
    const navOptions = document.getElementById("ms-nav-options");
    if (navOptions) navOptions.classList.toggle("ms-slide-down");
  }, []);

  // Toggle Quickbar
  const quickbar = useCallback(() => {
    const body = document.getElementById("body");
    if (body) body.classList.toggle("ms-has-quickbar");
  }, []);

  // Logout Handler
  const logoutUser = async () => {
    try {
      if (!user_name) {
        console.error("User not found");
        window.location.href = "/login";
        return;
      }

      await LogoutApi(user_name);

      localStorage.clear();
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      window.location.href = "/login";
    }
  };

  return (
    <nav className="navbar ms-navbar">
      <div className="ms-aside-toggler ms-toggler pl-0" onClick={navToggle}>
        <span className="ms-toggler-bar bg-primary" />
        <span className="ms-toggler-bar bg-primary" />
        <span className="ms-toggler-bar bg-primary" />
      </div>

      <div className="logo-sn ms-d-block-lg" style={{ marginLeft: "-390px" }}>
        <Link className="pl-0 ml-0 text-center" to="/">
          <img src={logo} alt="logo" />
        </Link>
      </div>

      <ul className="ms-nav-list ms-inline mb-0" id="ms-nav-options">
        <li className="ms-nav-item ms-search-form pb-0 py-0">
          <form className="ms-form">
            <div className="ms-form-group my-0 mb-0 has-icon fs-14">
              <input
                type="search"
                className="ms-form-input"
                name="search"
                placeholder="Search here..."
                onChange={(e) => {
                  const value = e.target.value;
                  window.dispatchEvent(
                    new CustomEvent("globalSearch", { detail: value })
                  );
                }}
              />
              <i className="flaticon-search text-disabled" />
            </div>
          </form>
        </li>

        {/* MAIL ICON */}
        <Dropdown className="ms-nav-item">
          <Dropdown.Toggle as={NavLink} className="text-disabled ms-has-notification">
            <i className="flaticon-mail" />
          </Dropdown.Toggle>
          <Dropdown.Menu className="dropdown-menu-right">
            <li className="dropdown-menu-header">
              <h6 className="dropdown-header ms-inline m-0">
                <span className="text-disabled">Mail</span>
              </h6>
              <span className="badge badge-pill badge-success">3 New</span>
            </li>
            <li className="dropdown-divider" />
            <Scrollbar className="ms-scrollable ms-dropdown-list"></Scrollbar>
          </Dropdown.Menu>
        </Dropdown>

        {/* NOTIFICATION ICON */}
        <Dropdown className="ms-nav-item dropdown">
          <Dropdown.Toggle as={NavLink} className="text-disabled ms-has-notification">
            <i className="flaticon-bell" />
          </Dropdown.Toggle>
          <Dropdown.Menu className="dropdown-menu dropdown-menu-right"></Dropdown.Menu>
        </Dropdown>

        <li className="ms-nav-item m-0 display-none-sm">
          <label className="ms-switch m-0">
            <input type="checkbox" id="remove-quickbar" defaultChecked onClick={quickbar} />
            <span className="ms-switch-slider round" />
          </label>
        </li>

        {/* USER DROPDOWN */}
        <Dropdown className="ms-nav-item ms-nav-user dropdown">
          <Dropdown.Toggle as={NavLink} className="icon-none">
            <img
              className="ms-user-img ms-img-round float-right"
              src={process.env.PUBLIC_URL + "/assets/img/dashboard/rakhan-potik-1.jpg"}
              alt="people"
            />
          </Dropdown.Toggle>

          <Dropdown.Menu className="dropdown-menu-right user-dropdown">
            <li className="dropdown-menu-header">
              <h6 className="dropdown-header ms-inline m-0">
                <span style={{ marginLeft: "20px", fontWeight: "bold", fontSize: "16px" }}>
                  Welcome, {userName} ({role})
                </span>
              </h6>
            </li>

            <li className="dropdown-divider" />

            <li className="ms-dropdown-list">
              <Link className="media fs-14 p-2" to="/prebuilt-pages/user-profile">
                <span>
                  <i className="flaticon-user mr-2" /> Profile
                </span>
              </Link>

              <Link className="media fs-14 p-2" to="/apps/email">
                <span>
                  <i className="flaticon-mail mr-2" /> Inbox
                </span>
                <span className="badge badge-pill badge-info">3</span>
              </Link>

              <Link className="media fs-14 p-2" to="/prebuilt-pages/user-profile">
                <span>
                  <i className="flaticon-gear mr-2" /> Account Settings
                </span>
              </Link>
            </li>

            <li className="dropdown-divider" />

            <li className="dropdown-menu-footer">
              <Link className="media fs-14 p-2" to="/prebuilt-pages/lock-screen">
                <span>
                  <i className="flaticon-security mr-2" /> Lock
                </span>
              </Link>
            </li>

            <li className="dropdown-menu-footer">
              <div className="media fs-14 p-2" onClick={logoutUser} style={{ cursor: "pointer" }}>
                <span>
                  <i className="flaticon-shut-down mr-2" /> Logout
                </span>
              </div>
            </li>
          </Dropdown.Menu>
        </Dropdown>
      </ul>

      <div className="ms-toggler ms-d-block-sm pr-0 ms-nav-toggler" onClick={optionsToggle}>
        <span className="ms-toggler-bar bg-primary" />
        <span className="ms-toggler-bar bg-primary" />
        <span className="ms-toggler-bar bg-primary" />
      </div>
    </nav>
  );
}

export default Topbar;
