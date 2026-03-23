import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminLayout from "./components/AdminLayout";
import Dashboard from "./pages/Dashboard";
import PagesList from "./pages/pages/index";
import PageForm from "./pages/pages/form";
import ServicesList from "./pages/services/index";
import BlogsList from "./pages/blogs/index";
import TestimonialsPage from "./pages/testimonials/index";
import LinksPage from "./pages/links/LinksPage";
import ThemePage from "./pages/ThemePage";
import ContactsList from "./pages/contacts/index";
import MediaLibrary from "./pages/MediaLibrary";
// In your router (e.g. App.tsx or routes.tsx)
import PagesList1 from "./pages/pages/PagesList";
import PageEdit from "./pages/pages/PageEdit";

export default function App() {
  return (
    <BrowserRouter>
      <AdminLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />

          {/* Pages */}

          <Route path="/pages" element={<PagesList1 />} />
          <Route path="/pages/edit/:id" element={<PageEdit />} />

          {/* <Route path="/pages" element={<PagesList />} />
          <Route path="/pages/new" element={<PageForm />} />
          <Route path="/pages/edit/:id" element={<PageForm />} /> */}

          {/* Services */}
          <Route path="/services" element={<ServicesList />} />
          <Route path="/services/new" element={<PageForm />} />
          <Route path="/services/edit/:id" element={<PageForm />} />

          {/* Blogs */}
          <Route path="/blogs" element={<BlogsList />} />
          <Route path="/blogs/new" element={<PageForm />} />
          <Route path="/blogs/edit/:id" element={<PageForm />} />

          {/* Testimonials */}
          <Route path="/testimonials" element={<TestimonialsPage />} />

          {/* Links */}
          <Route path="/header-links" element={<LinksPage type="header" />} />
          <Route path="/footer-links" element={<LinksPage type="footer" />} />

          {/* Theme */}
          <Route path="/theme" element={<ThemePage />} />

          {/* Contacts */}
          <Route path="/contacts" element={<ContactsList />} />

          {/* Media */}
          <Route path="/media" element={<MediaLibrary />} />
        </Routes>
      </AdminLayout>
    </BrowserRouter>
  );
}
