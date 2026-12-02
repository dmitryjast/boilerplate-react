import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthRoute from "./components/Routing/AuthRoute";
import PermissionRoute from "./components/Routing/PermissionRoute";

import PublicLayout from "./components/Layouts/PublicLayout/PublicLayout";
import DashboardLayout from "./components/Dashboard/DashboardLayout/DashboardLayout";

import Home from "./pages/HomePage/Home";
import About from "./pages/AboutPage/About";
import Features from "./pages/FeaturesPage/Features";
import Pricing from "./pages/PricingPage/Pricing";
import Contact from "./pages/ContactPage/Contact";

import Login from "./pages/Auth/Login/Login";
import Register from "./pages/Auth/Register/Register";
import Forgot from "./pages/Auth/Forgot/Forgot";
import ResetPassword from "./pages/Auth/ResetPassword/ResetPassword";
import VerifyEmail from "./pages/Auth/VerifyEmail/VerifyEmail";
import ConfirmEmailChange from "./pages/Auth/ConfirmEmailChange/ConfirmEmailChange";
import CancelEmailChange from "./pages/Auth/CancelEmailChange/CancelEmailChange";

import Policy from "./pages/PolicyPages/Policy";

import Overview from "./pages/Dashboard/Overview/Overview";
import Profile from "./pages/Dashboard/Profile/Profile";
import General from "./pages/Dashboard/Profile/General/General";
import Security from "./pages/Dashboard/Profile/Security/Security";
import Notifications from "./pages/Dashboard/Profile/Notifications/Notifications";
import DashboardNotFound from "./pages/Dashboard/NotFound/DashboardNotFound";
import Users from "./pages/Dashboard/Users/Users";
import UserEdit from "./pages/Dashboard/Users/UserEdit/UserEdit";
import Settings from "./pages/Dashboard/Settings/Settings";

import Unsubscribe from "./pages/UnsubscribePage/Unsubscribe";
import Elements from "./pages/ElementsPage/Elements";
import NotFound from "./pages/NotFoundPage/NotFound";


function App() {
  
  return (
    <BrowserRouter>
      <Routes>

        {/* Public site — Header + Footer */}
        <Route element={<PublicLayout />}>

          {/* Guest only Routes — redirect to / if logged in */}
          <Route element={<AuthRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Email links — work logged in or not */}
          <Route path="/forgot" element={<Forgot />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/confirm-email-change" element={<ConfirmEmailChange />} />
          <Route path="/cancel-email-change" element={<CancelEmailChange />} />
          <Route path="/unsubscribe" element={<Unsubscribe />} />

          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about-us" element={<About />} />
          <Route path="/features" element={<Features />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />

          {/* Policy Routes */}
          <Route path="/privacy-policy" element={<Policy title="Privacy Policy" />} />
          <Route path="/cookies-policy" element={<Policy title="Cookies Policy" />} />
          <Route path="/terms-and-conditions" element={<Policy title="Terms and Conditions" />} />

          {/* Other Routes */}
          {import.meta.env.DEV && <Route path="/elements" element={<Elements />} />}

          {/* 404 */}
          <Route path="*" element={<NotFound />} />

        </Route>

        {/* Dashboard — protected, own layout */}
        <Route element={<AuthRoute requireAuth />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            <Route path="profile" element={<Profile />}>
              <Route index element={<Navigate to="general" replace />} />
              <Route path="general" element={<General />} />
              <Route path="security" element={<Security />} />
              <Route path="notifications" element={<Notifications />} />
            </Route>
            <Route element={<PermissionRoute permission="users.read" fallback={<DashboardNotFound />} />}>
              <Route path="users" element={<Users />} />
              <Route path="users/:id" element={<UserEdit />} />
            </Route>
            <Route element={<PermissionRoute permission="settings.manage" fallback={<DashboardNotFound />} />}>
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<DashboardNotFound />} />
          </Route>
        </Route>

      </Routes>

    </BrowserRouter>
  )
}

export default App