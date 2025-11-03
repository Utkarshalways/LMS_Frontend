import { Link, useLocation } from "react-router-dom";
import dashboardIcon from "../../assets/dashboard-layout-svgrepo-com.svg"
import settingsIcon from "../../assets/settings-svgrepo-com.svg"
import testIcon from "../../assets/test-data-svgrepo-com.svg"
import profileIcon from "../../assets/profile-circle-svgrepo-com.svg"
import courseIcon from "../../assets/course-diary-svgrepo-com.svg"
import logoutIcon from "../../assets/logout-3-svgrepo-com.svg"
import { Button } from "./button";
import { useNavigate } from "react-router-dom";




const navItems = [
  { name: "Dashboard", path: "/dashboard" , logo: dashboardIcon },
  { name: "Courses", path: "/courses", logo: courseIcon },
  { name: "Tests", path: "/getalltests" ,logo: testIcon},
  { name: "Settings", path: "/settings", logo: settingsIcon },
];

export default function SidebarNav() {
  const location = useLocation();

  const navigate = useNavigate();

const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  navigate("/login");
}


  return (
    <aside className="bg-white dark:bg-zinc-900 h-full w-full p-2 flex flex-col justify-between border dark:border-white ">
      <div className="space-x-2 ">

      <div className="font-semibold text-3xl mb-12 w-full text-center">LMS</div>

      <div className="flex gap-1 flex-col w-full">
      {navItems.map(item => (
        <Link
        key={item.path}
        to={item.path}
        className={`flex gap-2 items-center  px-3 py-2 rounded hover:bg-blue-100 dark:hover:bg-zinc-700 transition ${
          location.pathname === item.path ? "bg-blue-200 dark:bg-zinc-700" : ""
          }`}
          >
            <img src={item.logo}
            alt={item.name}
            className="h-5 w-5"
            />
            <span>

            
          {item.name}
            </span>
        </Link>
      ))}
      </div>
      </div>
      <div className=" flex gap-2 items-center justify-center flex-col ">

        <div className="flex w-full gap-2 items-center justify-center cursor-pointer border rounded p-1">
            <img src={profileIcon}  className="h-8 w-8"/>
            profile
        </div>
        <Button variant={"destructive"} className="w-full cursor-pointer rounded" onClick={handleLogout}>
           <img src={logoutIcon}  className="h-6 w-6"/>
            logout
        </Button>

      </div>

    </aside>
  );
}
