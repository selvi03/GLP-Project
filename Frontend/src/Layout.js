import React, { useContext } from "react";
import { useLocation } from "react-router-dom";
import Topbar from "./components/layouts/Topbar";
import Sidebar from "./components/layouts/Sidenav";
import { UserContext } from "./UserContext";

function Layout({ children }) {
  const { userName, role } = useContext(UserContext);
  const location = useLocation();

  // Hide Topbar & Sidebar on login or root page
  const hideTopbar = location.pathname === "/login" || location.pathname === "/";

  return (
    <>
      {!hideTopbar && (
        <>
          <Topbar user_name={userName} role={role} />
          <Sidebar user_name={userName} role={role} />
        </>
      )}
      <div className="body-content">{children}</div>
    </>
  );
}

export default Layout;
