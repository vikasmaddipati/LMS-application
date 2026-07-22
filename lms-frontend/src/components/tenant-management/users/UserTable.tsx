"use client";
import React, { useState, useEffect } from "react";
import { FixedSizeList as List } from "react-window";
import { MoreVertical, Shield, User, Building, Clock } from "lucide-react";

// Generate 1000 mock users for virtualization demo
const mockUsers = Array.from({ length: 1000 }, (_, i) => ({
  id: `usr-${10000 + i}`,
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  role: i % 5 === 0 ? "Admin" : i % 3 === 0 ? "Instructor" : "Student",
  organization: i % 2 === 0 ? "Global University" : "Acme Corp",
  status: i % 10 === 0 ? "Pending" : i % 15 === 0 ? "Blocked" : "Active",
  lastLogin: "2 hours ago",
}));

export default function UserTable() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-700 border-green-200";
      case "Pending": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "Blocked": return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Admin": return <Shield size={14} className="mr-1 text-purple-600" />;
      case "Instructor": return <User size={14} className="mr-1 text-blue-600" />;
      default: return <User size={14} className="mr-1 text-gray-500" />;
    }
  };

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const user = mockUsers[index];
    return (
      <a 
        href={`/tenant-management/users/${user.id}`}
        style={style}
        className="flex items-center px-6 py-3 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group cursor-pointer"
      >
        <div className="w-12 shrink-0">
          <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" onClick={(e) => e.stopPropagation()} />
        </div>
        <div className="flex-1 min-w-0 pr-4">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 flex items-center justify-center text-xs font-bold mr-3 shrink-0">
              {user.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:text-primary-600 transition-colors">{user.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
            </div>
          </div>
        </div>
        <div className="w-32 shrink-0 flex items-center text-sm text-gray-600 dark:text-gray-300">
          {getRoleIcon(user.role)}
          {user.role}
        </div>
        <div className="w-48 shrink-0 flex items-center text-sm text-gray-600 dark:text-gray-300 truncate">
          <Building size={14} className="mr-1.5 text-gray-400" />
          {user.organization}
        </div>
        <div className="w-32 shrink-0">
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getStatusColor(user.status)}`}>
            {user.status}
          </span>
        </div>
        <div className="w-32 shrink-0 flex items-center text-xs text-gray-500 dark:text-gray-400">
          <Clock size={12} className="mr-1.5" />
          {user.lastLogin}
        </div>
        <div className="w-12 shrink-0 flex justify-end">
          <button className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
            <MoreVertical size={16} />
          </button>
        </div>
      </a>
    );
  };

  return (
    <div className="flex flex-col h-[600px] w-full">
      {/* Table Header */}
      <div className="flex items-center px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
        <div className="w-12 shrink-0">
          <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
        </div>
        <div className="flex-1 pr-4">User Details</div>
        <div className="w-32 shrink-0">Role</div>
        <div className="w-48 shrink-0">Organization</div>
        <div className="w-32 shrink-0">Status</div>
        <div className="w-32 shrink-0">Last Login</div>
        <div className="w-12 shrink-0 text-right">Actions</div>
      </div>

      {/* Virtualized Body */}
      <div className="flex-1 overflow-hidden">
        {isClient ? (
          <List
            height={560} // remaining height after header
            itemCount={mockUsers.length}
            itemSize={64} // row height
            width="100%"
          >
            {Row}
          </List>
        ) : (
          <div className="p-8 text-center text-gray-500">Loading directory...</div>
        )}
      </div>
      
      {/* Table Footer */}
      <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-xs text-gray-500 flex justify-between items-center">
        <span>Showing {mockUsers.length} total users (Virtualized)</span>
        <span>Scroll down to load more</span>
      </div>
    </div>
  );
}
