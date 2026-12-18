import { lazy, Suspense } from "react";
import { Routes, Route, Link } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import Home from "./pages/Home";

// Everything except the landing page is split into its own chunk, so visitors
// (and the admin console) only download what they actually open.
const About = lazy(() => import("./pages/About"));
const Architecture = lazy(() => import("./pages/Architecture"));
const ServiceDetail = lazy(() =>
  import("./pages/Architecture").then((m) => ({ default: m.ServiceDetail })),
);
const EdTech = lazy(() => import("./pages/EdTech"));
const StudentLogin = lazy(() => import("./pages/StudentLogin"));
const CareerHub = lazy(() => import("./pages/CareerHub"));
const OpportunityDetail = lazy(() =>
  import("./pages/CareerHub").then((m) => ({ default: m.OpportunityDetail })),
);
const Contact = lazy(() => import("./pages/Contact"));
const Legal = lazy(() => import("./pages/Legal"));
const StudentForm = lazy(() => import("./pages/StudentForm"));
const Admin = lazy(() => import("./pages/admin/Admin"));

const PageFallback = () => (
  <div className="grid min-h-[60vh] place-items-center text-sm text-zinc-500">
    Loading…
  </div>
);

const AdminFallback = () => (
  <div className="grid min-h-screen place-items-center bg-zinc-100">
    <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
      Loading Console…
    </span>
  </div>
);

const L = ({ children }) => (
  <Suspense fallback={<PageFallback />}>{children}</Suspense>
);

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
        <Route
          path="/about"
          element={
            <L>
              <About />
            </L>
          }
        />
        <Route
          path="/architecture"
          element={
            <L>
              <Architecture />
            </L>
          }
        />
        <Route
          path="/architecture/:slug"
          element={
            <L>
              <ServiceDetail />
            </L>
          }
        />
        <Route
          path="/edtech"
          element={
            <L>
              <EdTech />
            </L>
          }
        />
        <Route
          path="/student-login"
          element={
            <L>
              <StudentLogin />
            </L>
          }
        />
        <Route
          path="/careers"
          element={
            <L>
              <CareerHub />
            </L>
          }
        />
        <Route
          path="/careers/:id"
          element={
            <L>
              <OpportunityDetail />
            </L>
          }
        />
        <Route
          path="/contact"
          element={
            <L>
              <Contact />
            </L>
          }
        />
        <Route
          path="/forms/:slug"
          element={
            <L>
              <StudentForm />
            </L>
          }
        />
        <Route
          path="/legal/:kind"
          element={
            <L>
              <Legal />
            </L>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route
        path="/admin"
        element={
          <Suspense fallback={<AdminFallback />}>
            <Admin />
          </Suspense>
        }
      />
    </Routes>
  );
}
