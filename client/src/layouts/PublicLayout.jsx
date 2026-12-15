import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { ScrollProgress, BackToTop } from "../components/common/fx";

export default function PublicLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      <BackToTop />
      <Navbar />
      <main key={pathname} className="page-in flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
