

import { Outlet } from "react-router-dom";
import SidebarNav from "../ui/SidebarNavigation";
import TopBar from "../ui/Topbar";
import Footer from "../ui/Footer";

export default function Layout() {
  return (
    <div className="flex min-h-screen">
        <div className="w-1/6 h-screen sticky top-0 left-0 bg-white dark:bg-zinc-900">
      <SidebarNav />
        </div>
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-zinc-900">
        <TopBar />
        <main className="min-h-screen p-2 overflow-auto flex justify-center">
          <Outlet />
        </main>
        
      <Footer/>
      </div>
    </div>
  );
}
