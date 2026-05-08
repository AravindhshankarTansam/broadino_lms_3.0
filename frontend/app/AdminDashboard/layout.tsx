import StemBackground from "@/components/backgrounds/page";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Toaster } from "react-hot-toast";
import DisableActions from "@/components/DisableAction";
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) 
{
  return (
    <div className="admin-layout">
      <DisableActions /> 
      <StemBackground />

      <div className="admin-layout__content">
        <Sidebar />

        <div className="admin-layout__main">
          {/* 🔥 HEADER HERE */}
          <Header />

          {/* PAGE CONTENT */}
          <div style={{ padding: "16px 24px" }}>
            {children}
          </div>
        </div>
      </div>
      <Toaster position="top-right" reverseOrder={false} />
    </div>
  );
}