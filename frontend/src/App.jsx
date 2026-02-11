import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Public pages
import Home from "./pages/Home";
import About from "./pages/About";
import Teachers from "./pages/Teachers";
import Programs from "./pages/Programs";
import Gallery from "./pages/Gallery";
import GalleryDetail from "./pages/GalleryDetail";
import MealPlan from "./pages/MealPlan";
import Contact from "./pages/Contact";

// Admin pages
import AdminLayout from "./admin/AdminLayout";
import Login from "./admin/Login";
import Dashboard from "./admin/Dashboard";
import ManageCenter from "./admin/ManageCenter";
import ManageTeachers from "./admin/ManageTeachers";
import ManagePrograms from "./admin/ManagePrograms";
import ManageGallery from "./admin/ManageGallery";
import ManageMealPlan from "./admin/ManageMealPlan";
import ManageInquiries from "./admin/ManageInquiries";

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/teachers" element={<Teachers />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/gallery/:id" element={<GalleryDetail />} />
        <Route path="/meals" element={<MealPlan />} />
        <Route path="/contact" element={<Contact />} />

        {/* Admin routes */}
        <Route path="/admin/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="center" element={<ManageCenter />} />
          <Route path="teachers" element={<ManageTeachers />} />
          <Route path="programs" element={<ManagePrograms />} />
          <Route path="gallery" element={<ManageGallery />} />
          <Route path="meals" element={<ManageMealPlan />} />
          <Route path="inquiries" element={<ManageInquiries />} />
        </Route>
      </Routes>
      <Footer />
    </AuthProvider>
  );
}
