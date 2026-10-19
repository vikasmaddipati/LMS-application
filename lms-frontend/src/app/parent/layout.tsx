"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import RoleGuard from "@/components/auth/RoleGuard";

import { 
  LayoutDashboard, Users, GraduationCap, CalendarCheck, FileText, 
  BookOpenCheck, ShieldAlert, CreditCard, Calendar, MessageSquare, 
  BellRing, Bell, BrainCircuit, BarChart3, Settings, LogOut, ChevronDown, 
  Menu, X, Video, FolderOpen
} from "lucide-react";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [childDropdownOpen, setChildDropdownOpen] = useState(false);
  const [childrenList, setChildrenList] = useState<any[]>([]);
  const [activeChildIndex, setActiveChildIndex] = useState(0);
  const { logout } = useAuth();

  React.useEffect(() => {
    let isMounted = true;
    import('@/lib/api').then(({ default: api }) => {
      api.get('/users/parent/children')
        .then((res: any) => {
          if (isMounted && res.data && Array.isArray(res.data) && res.data.length > 0) {
            setChildrenList(res.data);
            const savedChildId = typeof window !== 'undefined' ? localStorage.getItem('lms_active_child_id') : null;
            const foundIdx = res.data.findIndex((c: any) => c.id === savedChildId);
            const initIdx = foundIdx >= 0 ? foundIdx : 0;
            setActiveChildIndex(initIdx);
            if (typeof window !== 'undefined') {
              localStorage.setItem('lms_active_child_id', res.data[initIdx].id);
              window.dispatchEvent(new CustomEvent('active-child-changed', { detail: res.data[initIdx] }));
            }
          }
        })
        .catch(() => {});
    });
    return () => { isMounted = false; };
  }, []);

  const activeChild = childrenList[activeChildIndex] || {
    name: "Student",
    grade: "10th Grade",
    avatar: "S"
  };

  const navItems = [
    { name: "Dashboard", href: "/parent", icon: <LayoutDashboard size={20} /> },
    { name: "Child Management", href: "/parent/children", icon: <Users size={20} /> },
    { name: "Academic Progress", href: "/parent/academics", icon: <GraduationCap size={20} /> },
    { name: "Attendance", href: "/parent/attendance", icon: <CalendarCheck size={20} /> },
    { name: "Assignments", href: "/parent/assignments", icon: <FileText size={20} /> },
    { name: "Examinations", href: "/parent/exams", icon: <BookOpenCheck size={20} /> },
    { name: "Live Classes", href: "/parent/live-classes", icon: <Video size={20} /> },
    { name: "Behavior & Wellbeing", href: "/parent/behavior", icon: <ShieldAlert size={20} /> },
    { name: "Communication", href: "/parent/communication", icon: <MessageSquare size={20} /> },
    { name: "Calendar", href: "/parent/calendar", icon: <Calendar size={20} /> },
    { name: "Fee Management", href: "/parent/fees", icon: <CreditCard size={20} /> },
    { name: "Documents", href: "/parent/documents", icon: <FolderOpen size={20} /> },
    { name: "Notifications", href: "/parent/notifications", icon: <Bell size={20} /> },
    { name: "AI Insights", href: "/parent/ai-insights", icon: <BrainCircuit size={20} /> },
    { name: "Reports", href: "/parent/reports", icon: <BarChart3 size={20} /> },
    { name: "Settings", href: "/parent/settings", icon: <Settings size={20} /> },
  ];

  return (
    <RoleGuard allowedRoles={["PARENT", "ADMIN", "SUPER_ADMIN"]}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-72 bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 dark:border-gray-800 shrink-0">
          <Link href="/parent" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">L</span>
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">LMS Parent</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-500 hover:text-gray-900">
            <X size={24} />
          </button>
        </div>

        {/* Global Child Switcher */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 shrink-0">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-2">Viewing Profile For</p>
          <div className="relative">
            <button 
              onClick={() => setChildDropdownOpen(!childDropdownOpen)}
              className="w-full flex items-center justify-between p-2 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                  {activeChild.avatar}
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{activeChild.name}</p>
                  <p className="text-xs font-medium text-gray-500">{activeChild.grade}</p>
                </div>
              </div>
              <ChevronDown size={16} className="text-gray-400" />
            </button>

            {/* Dropdown menu */}
            {childDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg z-50 overflow-hidden">
                {childrenList.map((ch, idx) => (
                  <button
                    key={ch.id || idx}
                    onClick={() => {
                      setActiveChildIndex(idx);
                      setChildDropdownOpen(false);
                      if (typeof window !== 'undefined') {
                        localStorage.setItem('lms_active_child_id', ch.id);
                        window.dispatchEvent(new CustomEvent('active-child-changed', { detail: ch }));
                      }
                    }}
                    className={`w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left border-b border-gray-100 dark:border-gray-700/50 ${activeChildIndex === idx ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
                      {ch.avatar || ch.name?.charAt(0) || 'S'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{ch.name}</p>
                      <p className="text-xs text-gray-500">{ch.grade}</p>
                    </div>
                  </button>
                ))}
                <Link href="/parent/children" className="w-full block p-3 text-center text-sm font-bold text-blue-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  Manage Children
                </Link>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => {
            const isDashboard = item.href === "/parent";
            const isActive = isDashboard
              ? (pathname === "/parent" || pathname === "/parent/")
              : (pathname === item.href || pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                  isActive 
                    ? 'bg-blue-600 text-white dark:bg-blue-600 dark:text-white font-semibold shadow-sm' 
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white font-medium'
                }`}
              >
                <div className={`transition-colors ${isActive ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                  {item.icon}
                </div>
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800 shrink-0">
          <button 
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors cursor-pointer"
          >
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden h-16 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 flex items-center px-4 shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 mr-2 text-gray-500 hover:text-gray-900">
            <Menu size={24} />
          </button>
          <span className="text-lg font-bold text-gray-900 dark:text-white">LMS Parent</span>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  </RoleGuard>
);
}
