"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { Activity, ShieldAlert, Cpu, Database, Server, RefreshCw, AlertTriangle, CheckCircle2 } from "lucide-react";
import BackButton from "@/components/BackButton";

export default function SystemHealthPage() {
  const [activeTab, setActiveTab] = useState<"health" | "security" | "platform">("health");
  const [healthData, setHealthData] = useState<any>(null);
  const [securityLogs, setSecurityLogs] = useState<any[]>([]);
  const [platformLogs, setPlatformLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setRefreshing(true);
    try {
      if (activeTab === "health") {
        const res = await api.get('/audit/health');
        setHealthData(res.data);
      } else if (activeTab === "security") {
        const res = await api.get('/audit/security?limit=50');
        setSecurityLogs(res.data.data || []);
      } else if (activeTab === "platform") {
        const res = await api.get('/audit/platform?limit=50');
        setPlatformLogs(res.data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch audit data", err);
    } finally {
      setLoading(false);
      setTimeout(() => setRefreshing(false), 500);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 font-sans text-gray-900 dark:text-white">
      <BackButton fallbackUrl="/admin" />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Activity className="text-indigo-600" /> System Health & Audit
          </h1>
          <p className="text-gray-500 mt-1">Monitor platform performance and review security logs.</p>
        </div>
        <button
          onClick={fetchData}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 border rounded-xl font-bold text-sm hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="flex space-x-1 border-b dark:border-gray-800 mb-6">
        <button
          onClick={() => setActiveTab("health")}
          className={`px-6 py-3 font-bold text-sm border-b-2 transition-colors ${activeTab === "health" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
        >
          System Health
        </button>
        <button
          onClick={() => setActiveTab("security")}
          className={`px-6 py-3 font-bold text-sm border-b-2 transition-colors ${activeTab === "security" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
        >
          Security Logs
        </button>
        <button
          onClick={() => setActiveTab("platform")}
          className={`px-6 py-3 font-bold text-sm border-b-2 transition-colors ${activeTab === "platform" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
        >
          Platform Events
        </button>
      </div>

      {loading && !refreshing ? (
        <div className="py-20 text-center text-gray-500">
          <RefreshCw className="animate-spin mx-auto mb-4" size={32} />
          <p>Loading {activeTab} data...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === "health" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-gray-900 border rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-start">
                  <div className="text-gray-500 text-xs font-bold uppercase mb-2">Platform Status</div>
                  <CheckCircle2 className="text-emerald-500" size={20} />
                </div>
                <div className="text-2xl font-black capitalize text-emerald-600">{healthData?.status || 'Unknown'}</div>
                <div className="text-xs text-gray-400 mt-2">Uptime: {healthData ? Math.floor(healthData.uptimeSeconds / 3600) : 0} hours</div>
              </div>

              <div className="bg-white dark:bg-gray-900 border rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-start">
                  <div className="text-gray-500 text-xs font-bold uppercase mb-2">CPU Usage</div>
                  <Cpu className="text-indigo-500" size={20} />
                </div>
                <div className="text-2xl font-black">{healthData?.cpuUsage || 0}%</div>
                <div className="w-full bg-gray-200 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${healthData?.cpuUsage || 0}%` }}></div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 border rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-start">
                  <div className="text-gray-500 text-xs font-bold uppercase mb-2">Memory Usage</div>
                  <Server className="text-amber-500" size={20} />
                </div>
                <div className="text-2xl font-black">{healthData?.memoryUsage || 0}%</div>
                <div className="w-full bg-gray-200 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: `${healthData?.memoryUsage || 0}%` }}></div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 border rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-start">
                  <div className="text-gray-500 text-xs font-bold uppercase mb-2">API Latency</div>
                  <Database className="text-blue-500" size={20} />
                </div>
                <div className="text-2xl font-black">{healthData?.apiLatency || 0} ms</div>
                <div className="text-xs text-gray-400 mt-2">DB Latency: {healthData?.dbLatency || 0} ms</div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="bg-white dark:bg-gray-900 border rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-6 py-4">Timestamp</th>
                      <th className="px-6 py-4">Action</th>
                      <th className="px-6 py-4">IP Address</th>
                      <th className="px-6 py-4">User ID</th>
                      <th className="px-6 py-4">User Agent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-gray-800">
                    {securityLogs.length === 0 ? (
                      <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No security logs found.</td></tr>
                    ) : securityLogs.map(log => (
                      <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="px-6 py-4 whitespace-nowrap text-xs">{new Date(log.createdAt).toLocaleString()}</td>
                        <td className="px-6 py-4 font-bold text-red-600 dark:text-red-400">
                          <div className="flex items-center gap-2"><ShieldAlert size={14} /> {log.action}</div>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs">{log.ipAddress}</td>
                        <td className="px-6 py-4 text-xs">{log.userId || 'System'}</td>
                        <td className="px-6 py-4 text-xs truncate max-w-[200px]" title={log.userAgent}>{log.userAgent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "platform" && (
            <div className="bg-white dark:bg-gray-900 border rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-6 py-4">Timestamp</th>
                      <th className="px-6 py-4">Module</th>
                      <th className="px-6 py-4">Action</th>
                      <th className="px-6 py-4">Actor ID</th>
                      <th className="px-6 py-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-gray-800">
                    {platformLogs.length === 0 ? (
                      <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No platform events found.</td></tr>
                    ) : platformLogs.map(log => (
                      <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="px-6 py-4 whitespace-nowrap text-xs">{new Date(log.createdAt).toLocaleString()}</td>
                        <td className="px-6 py-4 uppercase font-bold text-xs text-indigo-600">{log.module}</td>
                        <td className="px-6 py-4 font-medium">{log.action}</td>
                        <td className="px-6 py-4 text-xs">{log.actorId}</td>
                        <td className="px-6 py-4 text-xs">{log.details || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
