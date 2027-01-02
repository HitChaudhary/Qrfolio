import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import AdminLayout from "./components/AdminLayout";
import DashboardLayout from "./components/DashboardLayout";
import LandingLayout from "./components/landing/LandingLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminBusinessDetail from "./pages/admin/AdminBusinessDetail";
import AdminBusinesses from "./pages/admin/AdminBusinesses";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminSubscriptions from "./pages/admin/AdminSubscriptions";
import AdminUserDetail from "./pages/admin/AdminUserDetail";
import AdminUsers from "./pages/admin/AdminUsers";
import Analytics from "./pages/Analytics";
import BusinessForm from "./pages/BusinessForm";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import FaqPage from "./pages/landing/FaqPage";
import FeaturesPage from "./pages/landing/FeaturesPage";
import HowItWorksPage from "./pages/landing/HowItWorksPage";
import PricingPage from "./pages/landing/PricingPage";
import SolutionsPage from "./pages/landing/SolutionsPage";
import Links from "./pages/Links";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import PublicProfile from "./pages/PublicProfile";
import QrCode from "./pages/QrCode";
import Register from "./pages/Register";
import ReviewAssistant from "./pages/ReviewAssistant";
import Settings from "./pages/Settings";
import Subscription from "./pages/Subscription";

export default function App() {
  useEffect(() => {
    const notifyReady = () => {
      if (typeof window !== "undefined") {
        if (window.QRfolioLoader?.ready) {
          window.QRfolioLoader.ready();
        } else {
          window.dispatchEvent(new Event("qrfolio:app-ready"));
        }
      }
    };

    if (document.readyState === "complete") {
      notifyReady();
    } else {
      window.addEventListener("load", notifyReady, { once: true });
      const timer = setTimeout(notifyReady, 2500);
      return () => {
        window.removeEventListener("load", notifyReady);
        clearTimeout(timer);
      };
    }
  }, []);

  return (
    <Routes>
      {/* Multi-Page Client-Side Landing Side */}
      <Route element={<LandingLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/solutions" element={<SolutionsPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/faq" element={<FaqPage />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="business/new" element={<BusinessForm mode="create" />} />
        <Route path="business/edit" element={<BusinessForm mode="edit" />} />
        <Route path="links" element={<Links />} />
        <Route path="qr" element={<QrCode />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="subscription" element={<Subscription />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="users/:id" element={<AdminUserDetail />} />
        <Route path="businesses" element={<AdminBusinesses />} />
        <Route path="businesses/:id" element={<AdminBusinessDetail />} />
        <Route path="subscriptions" element={<AdminSubscriptions />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="/p/:slug" element={<PublicProfile />} />
      <Route path="/p/:slug/review/:linkId" element={<ReviewAssistant />} />
      <Route path="/p/:slug/review" element={<ReviewAssistant />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
