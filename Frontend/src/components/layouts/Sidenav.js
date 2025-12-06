import React, { Component, Fragment,useContext } from 'react';

import Scrollbar from 'react-perfect-scrollbar';
import { Accordion, NavLink } from 'react-bootstrap';
import logo from '../../assets/img/dashboard/greendash-logo.jpg';
import './global.css';
import { UserContext } from '../../UserContext'
import { Link } from 'react-router-dom';

function Sidenav() {
    // Fallback — if props missing, read from localStorage
 const { userName, role } = useContext(UserContext);

  // Fallback — still keep localStorage if needed
  const finalUserName = userName || localStorage.getItem("user_name");
  const finalRole = role || localStorage.getItem("role");

   const navToggle = () => {
    document.getElementById('body').classList.toggle('ms-aside-left-open');
    document.getElementById('ms-side-nav').classList.toggle('ms-aside-open');
    document.getElementById('overlayleft').classList.toggle('d-block');
  };

 
        return (
            <Fragment>
                <div className="ms-aside-overlay ms-overlay-left ms-toggler" id="overlayleft"  onClick={navToggle} />
                <Scrollbar id="ms-side-nav" className="side-nav fixed ms-aside-scrollable ms-aside-left" >
                    {/* Logo 
                    <div className="logo-sn ms-d-block-lg">
                        <Link className="pl-0 ml-0 text-center" to="/"> <img src={logo} alt="logo" /> </Link>
                    </div>
                     */}
                    <Accordion className="accordion ms-main-aside fs-14" id="side-nav-accordion">
                        {/* Dashboard */}
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="0" className="has-chevron">
                                <span><i className="material-icons fs-16">dashboard</i>Dashboard </span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="0">
                                <ul>
                                   
                                    <li> <Link to="/dashboard/web-analytics"> Web Analytics </Link> </li>
                                   {/*} <li> <Link to="/dashboard/social-media">Social Media</Link> </li>
                                    <li> <Link to="/dashboard/project-management">Project Management</Link> </li>
                                    <li> <Link to="/dashboard/client-management">Client Management</Link> </li>*/}
                                </ul>
                            </Accordion.Collapse>
                        </li>
                        {/* /Dashboard */}
                        {/* Order Page Elements */}
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="1" className="has-chevron">
                                <span><i className="fas fa-clipboard-list" />Orders</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="1">
                                <ul>
                           {(finalRole === "Super Admin" || finalRole === "Manager") && (
    <li><Link to="/order/order-reg">Registered Order</Link></li>
)}
                 <li> <Link to="/order/order-status">Order Status</Link> </li>
                           
                                </ul>
                            </Accordion.Collapse>
                        </li>
                        {/* /order page */}
                        {/* Product Page Elements */}
                              {(finalRole === "Super Admin" || finalRole === "Manager") && (
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="2" className="has-chevron">
                                <span><i className="fas fa-users" />Manage User </span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="2">
                                <ul>
                                    <li> <Link to="/RegisterUser/">Create User</Link> </li>
                                    <li> <Link to="/Usertable/">User Data</Link> </li>
                                {/*}    <li> <Link to="/product/product-detail/1">Products-Details</Link> </li>
                                    <li> <Link to="/product/cancel-product"> Cancel Products</Link> </li>
                                    <li> <Link to="/product/return-product">Return Products</Link> </li>
                              */}  </ul>
                            </Accordion.Collapse>
                        </li>)}
                        {finalRole === "Employee" && (
                         <li className="menu-item">
                            <Link to="/profile">
                                <span><i className="fas fa-user-circle" />Profile</span>
                            </Link>
                        </li>)}
                        {/* /Product page */}
                        {/*-Test Page Elements */}
                       
                        {/* /Customer page */}
                        {/* Invoice */}
                       
                        {/* /Invoice */}
                        {/* Add product */}
                            {(finalRole === "Super Admin" || finalRole === "Manager") && (
                        <li className="menu-item">
                            <Link to="/add-hospital/">
                                <span><i className="far fa-plus-square" />Manage Hospitals</span>
                            </Link>
                        </li>)}
                 {(finalRole === "Super Admin" || finalRole === "Manager") && (
    <li className="menu-item">
        <Link to="/test/master/" className="menu-link">
            <span><i className="fas fa-cannabis" />Manage Test</span>
        </Link>
    </li>
)}

                          {(finalRole === "Super Admin" || finalRole === "Manager") && (

                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="4" className="has-chevron">
                                <span><i className="fas fa-receipt" />Invoice</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="4">
                                <ul>
                                    <li> <Link to="/invoice/invoice">Invoice</Link> </li>
                                    <li> <Link to="/invoice/invoice-list">Invoice-List</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>)}
                        {/* /Add product */}
                        {/* Pricing 
                        <li className="menu-item">
                            <Link to="/pricing">
                                <span><i className="fas fa-dollar-sign" />Pricing</span>
                            </Link>
                        </li>
                      
                        <li className="menu-item">
                            <Link to="/shipment">
                                <span><i className="fas fa-truck" />Shipment</span>
                            </Link>
                        </li>
                       
                        <li className="menu-item">
                            <Link to="/widgets">
                                <span><i className="material-icons fs-16">widgets</i>Widgets</span>
                            </Link>
                        </li>
                       
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="5" className="has-chevron">
                                <span><i className="material-icons fs-16">filter_list</i>Basic UI Elements</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="5">
                                <ul>
                                    <li> <Link to="/ui-basic/accordions">Accordions</Link> </li>
                                    <li> <Link to="/ui-basic/alerts">Alerts</Link> </li>
                                    <li> <Link to="/ui-basic/buttons">Buttons</Link> </li>
                                    <li> <Link to="/ui-basic/breadcrumbs">Breadcrumbs</Link> </li>
                                    <li> <Link to="/ui-basic/badges">Badges</Link> </li>
                                    <li> <Link to="/ui-basic/cards">Cards</Link> </li>
                                    <li> <Link to="/ui-basic/progress-bars">Progress Bars</Link> </li>
                                    <li> <Link to="/ui-basic/preloaders">Pre-loaders</Link> </li>
                                    <li> <Link to="/ui-basic/pagination">Pagination</Link> </li>
                                    <li> <Link to="/ui-basic/tabs">Tabs</Link> </li>
                                    <li> <Link to="/ui-basic/typography">Typography</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>
                      
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="6" className="has-chevron">
                                <span><i className="material-icons fs-16">code</i>Advanced UI Elements</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="6">
                                <ul>
                                    <li> <Link to="/ui-advanced/draggables">Draggables</Link> </li>
                                    <li> <Link to="/ui-advanced/sliders">Sliders</Link> </li>
                                    <li> <Link to="/ui-advanced/modals">Modals</Link> </li>
                                    <li> <Link to="/ui-advanced/rating">Rating</Link> </li>
                                    <li> <Link to="/ui-advanced/tour">Tour</Link> </li>
                                    <li> <Link to="/ui-advanced/cropper">Cropper</Link> </li>
                                    <li> <Link to="/ui-advanced/range-slider">Range Slider</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>
                        
                        <li className="menu-item">
                            <Link to="/animation">
                                <span><i className="material-icons fs-16">format_paint</i>Animations</span>
                            </Link>
                        </li>
                       */}
                      {/*}  <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="7" className="has-chevron">
                                <span><i className="material-icons fs-16">input</i>Form Elements</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="7">
                                <ul>
                                    <li> <Link to="/form/form-elements">Form Elements</Link> </li>
                                    <li> <Link to="/form/form-layout">Form Layouts</Link> </li>
                                    <li> <Link to="/form/form-validation">Form Validation</Link> </li>
                                    <li> <Link to="/form/form-wizard">Form Wizard</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>
                        
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="8" className="has-chevron">
                                <span><i className="material-icons fs-16">equalizer</i>Charts</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="8">
                                <ul>
                                    <li> <Link to="/charts/chartjs">Chart JS</Link> </li>
                                    <li> <Link to="/charts/google-charts">Google Chart</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>
                        
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="9" className="has-chevron">
                                <span><i className="material-icons fs-16">tune</i>Tables</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="9">
                                <ul>
                                    <li> <Link to="/tables/basic-tables">Basic Tables</Link> </li>
                                    <li> <Link to="/tables/data-tables">Data tables</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>
                       
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="10" className="has-chevron">
                                <span><i className="material-icons fs-16">message</i>Popups</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="10">
                                <ul>
                                    <li> <Link to="/popups/sweet-alerts">Sweet Alerts</Link> </li>
                                    <li> <Link to="/popups/toast">Toast</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>
                       
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="11" className="has-chevron">
                                <span><i className="material-icons fs-16">border_color</i>Icons</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="11">
                                <ul>
                                    <li> <Link to="/icons/fontawesome">Fontawesome</Link> </li>
                                    <li> <Link to="/icons/flaticons">Flaticons</Link> </li>
                                    <li> <Link to="/icons/materialize">Materialize</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>
                      
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="12" className="has-chevron">
                                <span><i className="material-icons fs-16">map</i>Maps</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="12">
                                <ul>
                                    <li> <Link to="/maps/google-maps">Google Maps</Link> </li>
                                    <li> <Link to="/maps/vector-maps">Vector Maps</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>
                       
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="13" className="has-chevron">
                                <span><i className="material-icons fs-16">insert_drive_file</i>Pages</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="13">
                                <ul>
                                    <Accordion>
                                        <li className="menu-item">
                                            <Accordion.Toggle as={NavLink} variant="link" eventKey="14" className="has-chevron">
                                                Authentication
                                            </Accordion.Toggle>
                                            <Accordion.Collapse eventKey="14">
                                                <ul>
                                                    <li> <Link to="/prebuilt-pages/default-login">Default Login</Link> </li>
                                                    <li> <Link to="/prebuilt-pages/modal-login">Modal Login</Link> </li>
                                                    <li> <Link to="/prebuilt-pages/default-register">Default Registration</Link> </li>
                                                    <li> <Link to="/prebuilt-pages/modal-register">Modal Registration</Link> </li>
                                                    <li> <Link to="/prebuilt-pages/lock-screen">Lock Screen</Link> </li>
                                                </ul>
                                            </Accordion.Collapse>
                                        </li>
                                    </Accordion>
                                    <li> <Link to="/prebuilt-pages/coming-soon">Coming Soon</Link> </li>
                                    <li> <Link to="/prebuilt-pages/error">Error Page</Link> </li>
                                    <li className="menu-item"> <Link to="/prebuilt-pages/faq"> FAQ </Link> </li>
                                    <li className="menu-item"> <Link to="/prebuilt-pages/portfolio"> Portfolio </Link> </li>
                                    <li className="menu-item"> <Link to="/prebuilt-pages/user-profile"> User Profile </Link> </li>
                                    <li className="menu-item"> <Link to="/prebuilt-pages/invoice"> Invoice </Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li>
                       
                        <li className="menu-item">
                            <Accordion.Toggle as={NavLink} variant="link" eventKey="15" className="has-chevron">
                                <span><i className="material-icons fs-16">phone_iphone</i>Apps</span>
                            </Accordion.Toggle>
                            <Accordion.Collapse eventKey="15">
                                <ul>
                                    <li> <Link to="/apps/chat">Chat</Link> </li>
                                    <li> <Link to="/apps/email">Email</Link> </li>
                                    <li> <Link to="/apps/to-do-list">To-do List</Link> </li>
                                </ul>
                            </Accordion.Collapse>
                        </li> */}
                        {/* /Apps */}
                    </Accordion>
                </Scrollbar>
            </Fragment>
        );
    
}

export default Sidenav;