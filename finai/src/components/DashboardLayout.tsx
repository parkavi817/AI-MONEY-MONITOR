import { Outlet } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import { useIsMobile } from "@/hooks/use-mobile";

export default function DashboardLayout() {
  const isMobile = useIsMobile();

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className={`flex-1 ${isMobile ? "pt-14" : "ml-64"} p-4 sm:p-6 lg:p-8`}>
        <Outlet />
      </main>
    </div>
  );
}
