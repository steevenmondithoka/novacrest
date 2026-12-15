import { Routes, Route, Link } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import Home from "./pages/Home";
import About from "./pages/About";
import Architecture, { ServiceDetail } from "./pages/Architecture";
import EdTech from "./pages/EdTech";
import StudentLogin from "./pages/StudentLogin";
import CareerHub, { OpportunityDetail } from "./pages/CareerHub";
import Contact from "./pages/Contact";
import Legal from "./pages/Legal";
import Admin from "./pages/admin/Admin";

const NotFound = () => (
  <section className="section pt-40">
    <div className="container-x">
      <h1 className="text-5xl font-semibold">Page not found</h1>
      <Link to="/" className="btn-navy mt-6">
        Back to home
      </Link>
    </div>
  </section>
);

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/architecture" element={<Architecture />} />
        <Route path="/architecture/:slug" element={<ServiceDetail />} />
        <Route path="/edtech" element={<EdTech />} />
        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/careers" element={<CareerHub />} />
        <Route path="/careers/:id" element={<OpportunityDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/legal/:kind" element={<Legal />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
}
