// src/components/student/Sidebar.tsx
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaHome, FaBook, FaPlay, FaChalkboardTeacher, FaUserGraduate, FaComments, FaMoneyBillWave } from "react-icons/fa";

const menu = [
  { href: "/student", label: "Dashboard", icon: <FaHome /> },
  { href: "/student/marketplace", label: "Catalog", icon: <FaBook /> },
  { href: "/student/my-learning", label: "My Courses", icon: <FaPlay /> },
  { href: "/student/live-classes", label: "Live Classes", icon: <FaChalkboardTeacher /> },
  { href: "/student/assignments", label: "Assignments", icon: <FaUserGraduate /> },
  { href: "/student/community", label: "Community", icon: <FaComments /> },
  { href: "/student/billing", label: "Payments", icon: <FaMoneyBillWave /> },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:block">
      <nav className="flex flex-col h-full p-4">
        {menu.map(item => {
          const isDashboard = item.href === "/student";
          const isActive = isDashboard
            ? (pathname === "/student" || pathname === "/student/")
            : (pathname === item.href || pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center p-2.5 rounded-lg mb-1.5 transition-all duration-200 font-medium ${
                isActive
                  ? "bg-primary-600 text-white dark:bg-primary-600 dark:text-white font-semibold shadow-sm"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-700/60 dark:hover:text-white"
              }`}
            >
              <span className={`mr-3 text-lg transition-colors ${isActive ? "text-white" : "text-gray-500 dark:text-gray-400"}`}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
