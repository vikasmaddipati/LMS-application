// src/components/tenant/OrganizationDataGrid.tsx
import React, { useMemo } from "react";
import { useReactTable, getCoreRowModel, flexRender, ColumnDef } from "@tanstack/react-table";
import { useVirtual } from "react-virtual";
import { FaEllipsisV } from "react-icons/fa";

type Organization = {
  id: string;
  name: string;
  type: string;
  tenantId: string;
  plan: string;
  country: string;
  status: string;
  users: number;
  storage: string;
  health: number;
  security: number;
  created: string;
};

// Mock data - in real app replace with API hook
const data: Organization[] = Array.from({ length: 1000 }, (_, i) => ({
  id: `org-${i}`,
  name: `Organization ${i}`,
  type: i % 2 === 0 ? "University" : "Corporate",
  tenantId: `TID${1000 + i}`,
  plan: i % 3 === 0 ? "Enterprise" : "Standard",
  country: i % 5 === 0 ? "USA" : "UK",
  status: i % 4 === 0 ? "Active" : "Pending",
  users: Math.floor(Math.random() * 5000),
  storage: `${(Math.random() * 100).toFixed(1)} GB`,
  health: Math.floor(Math.random() * 100),
  security: Math.floor(Math.random() * 100),
  created: new Date(Date.now() - i * 86400000).toISOString().split("T")[0],
}));

const defaultColumns: ColumnDef<Organization>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: info => (
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-primary-200 rounded-full flex items-center justify-center text-sm font-medium text-primary-800">
          {info.row.original.name.charAt(0)}
        </div>
        <span>{info.getValue()}</span>
      </div>
    ),
  },
  { accessorKey: "type", header: "Type" },
  { accessorKey: "tenantId", header: "Tenant ID" },
  { accessorKey: "plan", header: "Plan" },
  { accessorKey: "country", header: "Country" },
  { accessorKey: "status", header: "Status", cell: info => (
      <span className={`px-2 py-0.5 rounded-full text-xs ${info.getValue() === "Active" ? "bg-green-100 dark:bg-green-900 text-green-800" : "bg-yellow-100 dark:bg-yellow-900 text-yellow-800"}`}>{info.getValue()}</span>
    )
  },
  { accessorKey: "users", header: "Users" },
  { accessorKey: "storage", header: "Storage" },
  { accessorKey: "health", header: "Health", cell: info => (
      <div className="w-20 bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
        <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${info.getValue()}%` }} />
      </div>
    )
  },
  { accessorKey: "security", header: "Security", cell: info => (
      <div className="w-20 bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
        <div className="bg-primary-400 h-2.5 rounded-full" style={{ width: `${info.getValue()}%` }} />
      </div>
    )
  },
  { accessorKey: "created", header: "Created" },
  {
    id: "actions",
    header: "",
    cell: () => (
      <button className="text-gray-500 hover:text-gray-700" aria-label="Row actions">
        <FaEllipsisV />
      </button>
    ),
    size: 40,
  },
];

export default function OrganizationDataGrid() {
  const columns = useMemo(() => defaultColumns, []);
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    enableColumnResizing: true,
    columnResizeMode: "onChange",
  });

  const { rows } = table.getRowModel();
  const parentRef = React.useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtual({
    size: rows.length,
    parentRef,
    overscan: 5,
  });

  return (
    <div className="border rounded-md overflow-hidden" ref={parentRef} style={{ height: "600px" }}>
      <table className="min-w-full table-auto text-sm">
        <thead className="bg-gray-100 dark:bg-gray-800">
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map(header => (
                <th
                  key={header.id}
                  className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300"
                  style={{ width: header.getSize() }}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {rowVirtualizer.virtualItems.map(virtualRow => {
            const row = rows[virtualRow.index];
            return (
              <tr key={row.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-4 py-2" style={{ width: cell.column.getSize() }}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
