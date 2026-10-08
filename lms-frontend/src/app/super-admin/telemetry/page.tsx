"use client";
import React from "react";
import { Activity, Server, Cpu, Database, CheckCircle2, RefreshCw } from "lucide-react";
import BackButton from "@/components/BackButton";

export default function TelemetryPage() {
  const services = [
    { name: "NestJS API Server Engine", status: "HEALTHY", uptime: "99.98%", latency: "14ms", load: "18%" },
    { name: "MySQL 8.0 Master Database", status: "HEALTHY", uptime: "99.99%", latency: "2ms", load: "24%" },
    { name: "Socket.IO Real-Time Telemetry", status: "HEALTHY", uptime: "99.95%", latency: "8ms", load: "12%" },
    { name: "LiveKit WebRTC Media Server", status: "ONLINE", uptime: "99.90%", latency: "35ms", load: "31%" },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <BackButton fallbackUrl="/super-admin" />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">System Telemetry & Health</h1>
          <p className="text-gray-500 text-sm mt-1">Real-time infrastructure monitoring, CPU load, and response latency.</p>
        </div>
        <button onClick={() => window.location.reload()} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border rounded-lg text-sm font-medium hover:bg-gray-50">
          <RefreshCw size={16} /> Refresh Metrics
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase">System Status</span>
            <CheckCircle2 size={18} className="text-green-500" />
          </div>
          <p className="text-2xl font-bold text-green-600">Operational</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">Avg Response Time</span>
          <p className="text-2xl font-bold text-indigo-600 mt-2">14 ms</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">DB Connection Pool</span>
          <p className="text-2xl font-bold text-purple-600 mt-2">10 / 50 Active</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">WebSockets</span>
          <p className="text-2xl font-bold text-blue-600 mt-2">142 Connected</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden p-6 space-y-4">
        <h2 className="font-semibold text-lg text-gray-900 dark:text-white">Active Infrastructure Services</h2>
        <div className="space-y-4">
          {services.map((srv, idx) => (
            <div key={idx} className="p-4 border rounded-xl flex items-center justify-between hover:border-indigo-300 transition-colors">
              <div className="flex items-center gap-3">
                <Server className="text-indigo-500" size={24} />
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">{srv.name}</h3>
                  <p className="text-xs text-gray-500">Uptime: {srv.uptime} • Latency: {srv.latency}</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">Load: {srv.load}</span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                  {srv.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
