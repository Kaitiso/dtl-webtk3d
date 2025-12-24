import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layout/MainLayout";
import Home from "./pages/Home";
import Features from "./pages/Features"; // <-- NEW
import JoinUs from "./pages/JoinUs"; // <-- NEW
import Dashboard from "./pages/Dashboard"; // <-- thêm
import MyDashboard from "./pages/MyDashboard"; // <-- nhớ import
import ResetPassword from "./pages/ResetPassword";
import AssetsPage from "./pages/Assets";
import My3DProjects from "./pages/My3DProjects"; // <-- NEW
import Profile from "./pages/Profile"; // <-- NEW
import AdminUsers from "./pages/AdminUsers"; // <-- ADMIN
import AdminRevenue from "./pages/AdminRevenue"; // <-- ADMIN
import AuthPage from "./pages/Home";
import Design from "./pages/Design";
import { useForceScroll } from "./hooks/useForceScroll";
import Lms, {
  Home as LmsHome,
  Roadmap as LmsRoadmap,
  Blog as LmsBlog,
  CourseDetail as LmsCourseDetail,
} from "./pages/Lms";

export default function App() {
  // Force enable scrolling on all pages
  useForceScroll();
  
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="design" element={<Design />} />
        <Route path="lms/*" element={<Lms />}>
          <Route index element={<LmsHome />} />
          <Route path="roadmap" element={<LmsRoadmap />} />
          <Route path="blog" element={<LmsBlog />} />
          <Route path="course/:id" element={<LmsCourseDetail />} />
        </Route>
        <Route path="my-dashboard" element={<MyDashboard />} />
        <Route path="my-3d-projects" element={<My3DProjects />} /> {/* NEW */}
        <Route path="profile" element={<Profile />} /> {/* NEW */}
        <Route path="assets" element={<AssetsPage />} />
        
        {/* Admin Routes */}
        <Route path="admin/users" element={<AdminUsers />} />
        <Route path="admin/revenue" element={<AdminRevenue />} />
        
        <Route path="features" element={<Features />} />
        <Route path="join" element={<JoinUs />} />
        <Route path="pricing" element={<div className="page">Pricing</div>} />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth" element={<AuthPage />} />
      </Route>
    </Routes>
  );
}
