// src/components/tenant-management/BulkActions.tsx
import React from "react";
import { Trash2, CheckCircle, Download } from "lucide-react";

export default function BulkActions() {
  return (
    <div className="flex items-center gap-2">
      <button
        className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-primary-600 text-white hover:bg-primary-700 transition"
      >
        <CheckCircle size={16} /> Enable
      </button>
      <button
        className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-gray-600 text-white hover:bg-gray-700 transition"
      >
        <CheckCircle size={16} /> Disable
      </button>
      <button
        className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-red-600 text-white hover:bg-red-700 transition"
      >
        <Trash2 size={16} /> Delete
      </button>
      <button
        className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-green-600 text-white hover:bg-green-700 transition"
      >
        <Download size={16} /> Export CSV
      </button>
    </div>
  );
}
