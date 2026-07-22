// src/components/tenant/QuickActionsBar.tsx
import Link from "next/link";
import { FaPlus, FaUserPlus, FaFileExport, FaTrash } from "react-icons/fa";

export default function QuickActionsBar() {
  return (
    <div className="flex flex-wrap gap-4 items-center">
      <Link
        href="/admin/organizations/create"
        className="inline-flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
      >
        <FaPlus className="mr-2" />
        Create Organization
      </Link>
      <Link
        href="/admin/organizations/invite"
        className="inline-flex items-center bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
      >
        <FaUserPlus className="mr-2" />
        Invite Admin
      </Link>
      <button
        className="inline-flex items-center bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition"
        onClick={() => alert('Export logic placeholder')}
      >
        <FaFileExport className="mr-2" />
        Export CSV
      </button>
      <button
        className="inline-flex items-center bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 px-4 py-2 rounded-md hover:bg-red-200 dark:hover:bg-red-800 transition"
        onClick={() => alert('Bulk suspend placeholder')}
      >
        <FaTrash className="mr-2" />
        Bulk Suspend
      </button>
    </div>
  );
}
