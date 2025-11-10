import { Link, useLocation } from "react-router-dom";
import { FaTachometerAlt, FaBook, FaClipboard, FaCog, FaUserCircle,  } from 'react-icons/fa';
import { IoIosAddCircle } from "react-icons/io";
import { CgLogOut, CgProfile } from "react-icons/cg";
import { useAuth } from "../../context/AuthContext";


import type { IconType } from "react-icons/lib";

import MindOrbitLogo from "../../assets/logoMindOrbit-removebg-preview.png"
import { Button } from "./button";
import { useNavigate } from "react-router-dom";

interface NavItem {
  name: string;
  path: string;
  logo: IconType;
}

const navItems: NavItem[] = [
  { name: "Dashboard", path: "/dashboard", logo: FaTachometerAlt },
  { name: "Tests", path: "/getalltest", logo: FaClipboard },
  // { name: "Settings", path: "/settings", logo: FaCog },
];


const instructorNavItems = [
  // { name: "Manage Courses", path: "/courses/:courseId/manage", logo: FaCog },
  { name: "Pending Enrollments", path: "/instructor/pending-enrollments", logo: FaClipboard },
  { name: "Pending reviews", path: "/courses/:courseId/assignments/review", logo: FaClipboard },
  { name: "New Courses", path: "/courses/new", logo: IoIosAddCircle },
  { name: "Courses", path: "/courses", logo: FaBook },
  // {name: "Courses Management", path: "/courses/:courseId/manage", logo: FaBook}
  // ...other instructor routes
];

const adminNavItems = [
  { name: "Admin Panel", path: "/admin", logo: FaCog },
  { name: "User Management", path: "/admin/users", logo: FaUserCircle },
  // ...other admin routes
];



export default function SidebarNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const userRoles = user?.roles ?? [];

  let itemsToShow = [...navItems];
  if (userRoles.includes("admin")) {
    itemsToShow = itemsToShow.concat(adminNavItems,instructorNavItems);
  }
  else if (userRoles.includes("instructor")) {
    itemsToShow = itemsToShow.concat(instructorNavItems);
  }
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }


  return (
    <aside className="bg-white dark:bg-zinc-900 h-full w-full p-2 flex flex-col justify-between border-r">
      <div className="space-x-2 ">

        <div className="mb-12 w-full text-center flex justify-center items-center">
          <img src={MindOrbitLogo} alt="logo" className=" w-18 h-14 scale-135 cursor-pointer" onClick={() => (navigate("/dashboard"))} />
        </div>

        <div className="flex gap-1 flex-col w-full">
          {itemsToShow.map(item => {
            const Icon = item.logo;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex gap-4 font-normal items-center max-lg:justify-center hover:shadow px-3 py-2 rounded hover:bg-slate-100
    dark:hover:bg-black transition ${location.pathname === item.path ? "bg-slate-200 dark:bg-zinc-700 font-medium" : ""
                  }`}
              >
                <Icon className="text-slate-800 dark:text-white" />
                <span className=" max-lg:hidden">
                  {item.name}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
      <div className=" flex gap-2 items-center justify-center flex-col ">

        <Button className="flex w-full gap-2 items-center justify-center cursor-pointer rounded p-1"
          variant={"outline"}
          onClick={() => navigate("/me")}
        >
          <CgProfile className="w-5 h-5" />
          <span className="max-lg:hidden">

            profile
          </span>
        </Button>
        <Button variant={"destructive"} className="w-full cursor-pointer rounded" onClick={handleLogout}>
          <CgLogOut />

          <span className="max-lg:hidden">

            logout
          </span>
        </Button>

      </div>

    </aside>
  );
}
