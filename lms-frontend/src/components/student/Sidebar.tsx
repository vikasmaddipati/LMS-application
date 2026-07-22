// src/components/student/Sidebar.tsx
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaHome, FaBook, FaPlay, FaChalkboardTeacher, FaUserGraduate, FaComments, FaMoneyBillWave } from "react-icons/fa";

const menu = [
  { href: "/dashboard", label: "Dashboard", icon: <FaHome /> },
  { href: "/catalog", label: "Catalog", icon: <FaBook /> },
  { href: "/my-courses", label: "My Courses", icon: <FaPlay /> },
  { href: "/live", label: "Live Classes", icon: <FaChalkboardTeacher /> },
  { href: "/assignments", label: "Assignments", icon: <FaUserGraduate /> },
  { href: "/community", label: "Community", icon: <FaComments /> },
  { href: "/payments", label: "Payments", icon: <FaMoneyBillWave /> },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:block">
      <nav className="flex flex-col h-full p-4">
        {menu.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center p-2 rounded-md mb-2 transition-colors ${pathname.startsWith(item.href) ? "bg-primary-100 dark:bg-primary-900 text-primary-600" : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
          >
            <span className="mr-3 text-lg">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
