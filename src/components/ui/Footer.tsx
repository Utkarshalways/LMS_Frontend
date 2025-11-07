import { FaTwitter, FaYoutube, FaFacebook } from "react-icons/fa";
import logoMindOrbit from "../../assets/logoMindOrbit-removebg-preview.png";

const Footer = () => (
  <footer className="w-full bg-white border-t p-6 flex items-center justify-between dark:bg-zinc-900 dark:border-zinc-700">
    <div className="flex gap-4 justify-center items-center">
      {/* Logo/Brand Icon */}
      <img src={logoMindOrbit} className="scale-150 z-0 w-25 h-25" alt="MindOrbit Logo"/>
      {/* Optional subtitle */}
      {/* <span className="text-gray-500 dark:text-gray-300 text-sm">
        An Learning Management System
      </span> */}
    </div>
    <div className="flex flex-col items-end">
      <span className="text-gray-400 dark:text-gray-300 text-sm mb-2">Social</span>
      <div className="flex gap-5">
        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
          <FaTwitter className="text-gray-400 dark:text-gray-300 hover:text-blue-500 dark:hover:text-blue-400 text-xl" />
        </a>
        <a href="https://youtube.com" target="_blank" rel="noopener noreferrer">
          <FaYoutube className="text-gray-400 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 text-xl" />
        </a>
        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
          <FaFacebook className="text-gray-400 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 text-xl" />
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
