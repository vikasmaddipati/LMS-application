// src/components/tenant/Sidebar.tsx
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaHome, FaBuilding, FaChartBar, FaShieldAlt, FaCog } from "react-icons/fa";

const menu = [
  { href: "/admin", label: "Dashboard", icon: <FaHome /> },
  { href: "/admin/organizations", label: "Organizations", icon: <FaBuilding /> },
  { href: "/admin/analytics", label: "Analytics", icon: <FaChartBar /> },
  { href: "/admin/analytics/cohorts", label: "Cohort Analytics", icon: <FaChartBar /> },
  { href: "/admin/security", label: "Security", icon: <FaShieldAlt /> },
  { href: "/admin/settings", label: "Settings", icon: <FaCog /> },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:block">
      <nav className="flex flex-col h-full p-4">
        {menu.map((item) => {
          const isDashboard = item.href === "/admin";
          const isActive = isDashboard
            ? (pathname === "/admin" || pathname === "/admin/")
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
