import React, { Suspense ,useEffect,useState} from 'react';
import { BrowserRouter as Router, Route, Routes,useLocation } from 'react-router-dom';
import Content from './components/sections/prebuilt-pages/default-login/Content';
import Sidebar from './components/layouts/Sidenav';
import Topbar from './components/layouts/Topbar';
import UserTable from './components/pages/users/Usertable';
import RegisterUser from './components/pages/users/RegisterUser';
import HospitalDetail from './components/sections/hospitalmatser/HospitalDetails';
import OrderStatus from './components/sections/order/order-status/OrderStatus';
import ProfilePage from './components/pages/users/profilepage';
import { UserProvider } from "./UserContext";
import Layout from './Layout';
const Preloader = React.lazy(() => import("./components/layouts/Preloader"));

const Home = React.lazy(() => import("./components/pages/Home"));
const Webanalytics = React.lazy(() => import("./components/pages/dashboard/Webanalytics"));
const Socialmedia = React.lazy(() => import("./components/pages/dashboard/Socialmedia"));
const Projectmanagement = React.lazy(() => import("./components/pages/dashboard/Projectmanagement"));
const Clientmanagement = React.lazy(() => import("./components/pages/dashboard/Clientmanagement"));

// Order Page
const OrderReg = React.lazy(() => import("./components/pages/order/OrderReg"));
//const Productgrid = React.lazy(() => import("./components/pages/product/Productgrid"));
//const Productdetail = React.lazy(() => import("./components/pages/product/Productdetail"));
//const Cancelproduct = React.lazy(() => import("./components/pages/product/Cancelproduct"));
//const Returnproduct = React.lazy(() => import("./components/pages/product/Returnproduct"));
// Customer Page
const TestPage = React.lazy(() => import("./components/pages/customer/TestPage"));
const Reviews = React.lazy(() => import("./components/pages/customer/Reviews"));
// Invoice
const Invoice = React.lazy(() => import("./components/pages/invoice/Invoice"));
const Invoicelist = React.lazy(() => import("./components/pages/invoice/Invoicelist"));

const AddHospital = React.lazy(() => import("./components/pages/AddHospital"));

// Pricing
const Pricing = React.lazy(() => import("./components/pages/Pricing"));

// Shipment
const Shipment = React.lazy(() => import("./components/pages/Shipment"));

// Widgets
const Widgets = React.lazy(() => import("./components/pages/Widgets"));

// Prebuilt Pages
const Defaultlogin = React.lazy(() => import("./components/pages/prebuilt-pages/Defaultlogin"));
const Modallogin = React.lazy(() => import("./components/pages/prebuilt-pages/Modallogin"));
const Defaultregister = React.lazy(() => import("./components/pages/prebuilt-pages/Defaultregister"));
const Modalregister = React.lazy(() => import("./components/pages/prebuilt-pages/Modalregister"));
const Lockscreen = React.lazy(() => import("./components/pages/prebuilt-pages/Lockscreen"));
const Comingsoon = React.lazy(() => import("./components/pages/prebuilt-pages/Comingsoon"));
const Error = React.lazy(() => import("./components/pages/prebuilt-pages/Error"));
const Faq = React.lazy(() => import("./components/pages/prebuilt-pages/Faq"));
const Portfolio = React.lazy(() => import("./components/pages/prebuilt-pages/Portfolio"));
const Userprofile = React.lazy(() => import("./components/pages/prebuilt-pages/Userprofile"));
const Pageinvoice = React.lazy(() => import("./components/pages/prebuilt-pages/Invoice"));

// Apps
const Chat = React.lazy(() => import("./components/pages/apps/Chat"));
const Email = React.lazy(() => import("./components/pages/apps/Email"));
const Todolist = React.lazy(() => import("./components/pages/apps/Todolist"));

function App() {
 

 const [userName, setUserName] = useState(null);
  const [role, setRole] = useState(null);
 

  return (
      <UserProvider value={{ userName, role, setUserName, setRole }}>
      
      <Suspense fallback={<div>Loading...</div>}>
        <Preloader />
         
        <Layout >
        <Routes>
        
          {/* Dashboard */}
           <Route path="/" element={<Content
                setUserName={setUserName}
                setRole={setRole}
              />} />
          <Route
            path="/login"
            element={
              <Content
                setUserName={setUserName}
                setRole={setRole}
              />
            }
          />
         {/*} <Route path="/" element={<Home />} />*/}
          <Route path="/dashboard/web-analytics" element={<Webanalytics user_name={userName} role={role}/>} />
          <Route path="/dashboard/social-media" element={<Socialmedia />} />
          <Route path="/dashboard/project-management" element={<Projectmanagement />} />
          <Route path="/dashboard/client-management" element={<Clientmanagement />} />
<Route path="/hospital/detail/:id" element={<HospitalDetail />} />

          {/* Order Page */}
          <Route path="/order/order-status" element={<OrderStatus />} />
 <Route path="/order/order-reg" element={<OrderReg />} />

          {/* Product Page */}

          <Route path="/RegisterUser/" element={<RegisterUser  user_name={userName} role={role} />} />
          <Route path="/Usertable/" element={<UserTable user_name={userName} role={role}  />} />
          <Route path="/profile" element={< ProfilePage/>} />
         
          {/* Customer Page */}
          <Route path="/test/master/" element={<TestPage />} />
          <Route path="/customer/reviews" element={<Reviews />} />

          {/* Invoice */}
          <Route path="/invoice/invoice" element={<Invoice />} />
          <Route path="/invoice/invoice-list" element={<Invoicelist />} />

          {/* Add product */}
          <Route path="/add-hospital/" element={<AddHospital />} />

          {/* Pricing */}
          <Route path="/pricing" element={<Pricing />} />

          {/* Shipment */}
          <Route path="/shipment" element={<Shipment />} />

          {/* Widgets */}
          <Route path="/widgets" element={<Widgets />} />

          {/* Prebuilt Pages */}
          <Route path="/prebuilt-pages/default-login" element={<Defaultlogin />} />
          <Route path="/prebuilt-pages/modal-login" element={<Modallogin />} />
          <Route path="/prebuilt-pages/default-register" element={<Defaultregister />} />
          <Route path="/prebuilt-pages/modal-register" element={<Modalregister />} />
          <Route path="/prebuilt-pages/lock-screen" element={<Lockscreen />} />
          <Route path="/prebuilt-pages/coming-soon" element={<Comingsoon />} />
          <Route path="/prebuilt-pages/error" element={<Error />} />
          <Route path="/prebuilt-pages/faq" element={<Faq />} />
          <Route path="/prebuilt-pages/portfolio" element={<Portfolio />} />
          <Route path="/prebuilt-pages/user-profile" element={<Userprofile />} />
          <Route path="/prebuilt-pages/invoice" element={<Pageinvoice />} />

          {/* Apps */}
          <Route path="/apps/chat" element={<Chat />} />
          <Route path="/apps/email" element={<Email />} />
          <Route path="/apps/to-do-list" element={<Todolist />} />
        </Routes>
      
        </Layout>
       
         
      </Suspense>
    </UserProvider>
  );
}

export default App;
