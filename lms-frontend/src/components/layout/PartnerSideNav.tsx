"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

import {
  LayoutDashboard,
  Users,
  DollarSign,
  FileText,
  LogOut,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

const navItems = [
  { href: "/partner/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/partner/leads", icon: Users, label: "My Leads" },
  { href: "/partner/earnings", icon: DollarSign, label: "Earnings" },
  { href: "/partner/invoices", icon: FileText, label: "Invoices" },
];

export default function PartnerSideNav() {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuth();
  
  return (
    <nav
      className={`bg-card border-r border-border transition-all duration-300 flex flex-col ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <div className="p-4 flex justify-between items-center border-b border-border">
        {!collapsed && <span className="font-bold text-lg text-primary tracking-tight">Partner Panel</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-md hover:bg-muted text-muted-foreground transition-colors"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = false; // We can use usePathname() if we want it to be active
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center px-4 py-3 mx-2 rounded-lg transition-colors group ${
                isActive
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              title={collapsed ? item.label : ""}
            >
              <item.icon
                size={20}
                className={`min-w-[20px] ${isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"}`}
              />
              {!collapsed && <span className="ml-3 truncate">{item.label}</span>}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-border">
        <button
          onClick={logout}
          className="flex items-center w-full px-4 py-3 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors group"
          title={collapsed ? "Logout" : ""}
        >
          <LogOut size={20} className="min-w-[20px] group-hover:text-destructive" />
          {!collapsed && <span className="ml-3">Logout</span>}
        </button>
      </div>
    </nav>
  );
}
