import { useState } from "react";
import Footer from "@/components/Footer";
import AdminSidebar from "../../components/quanly/thanh-ben-quan-ly-qldn";
import AdminHeader from "../../components/admin/tieu-de-quan-tri";
import { Outlet } from "react-router-dom";
import { SearchProvider } from "@/contexts/SearchContext";

const BoCucQuanLyDoanhNghiep = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 flex flex-col">
        <SearchProvider>
          <AdminHeader />
          <main className="flex-1 overflow-y-auto bg-white">
            <Outlet />
          </main>
        </SearchProvider>
        <Footer />
      </div>
    </div>
  );
};

export default BoCucQuanLyDoanhNghiep;
