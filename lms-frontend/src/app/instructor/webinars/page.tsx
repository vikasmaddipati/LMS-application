"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, Calendar, Users, Video, Clock } from "lucide-react";
import api from "@/lib/api";
import BackButton from "@/components/BackButton";

function formatCountdown(targetDate: string | Date) {
  const diff = new Date(targetDate).getTime() - Date.now();
  if (diff <= 0) return "Live / Starting Now";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}

export default function WebinarsDashboard() {
  const [webinars, setWebinars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchWebinars();
  }, []);

  const fetchWebinars = async () => {
    try {
      const res = await api.get("/webinars");
      setWebinars(res.data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: any = {
      DRAFT: "bg-gray-100 text-gray-800",
      SCHEDULED: "bg-blue-100 text-blue-800",
      REGISTRATION_OPEN: "bg-purple-100 text-purple-800",
      LIVE: "bg-red-100 text-red-800 animate-pulse",
      COMPLETED: "bg-green-100 text-green-800",
      CANCELLED: "bg-gray-200 text-gray-500",
    };
    return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${map[status] || map.DRAFT}`}>{status}</span>;
  };

  const filteredWebinars = webinars.filter((w) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (w.title && w.title.toLowerCase().includes(q)) ||
      (w.slug && w.slug.toLowerCase().includes(q)) ||
      (w.status && w.status.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      <BackButton href="/instructor" />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Webinars</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Manage your live webinars, automated events, and interactive broadcasts.</p>
        </div>
        <Link
          href="/instructor/webinars/create"
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm"
        >
          <Plus size={16} /> Create Webinar
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search webinars by title or status..."
              className="w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-gray-500">Loading webinars from database...</div>
        ) : filteredWebinars.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-gray-700 rounded-full flex items-center justify-center text-indigo-600 mb-4">
              <Video size={32} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              {searchQuery ? "No webinars match your search" : "No webinars yet"}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-xs max-w-sm mb-6">
              {searchQuery ? "Try searching for a different keyword." : "Create your first live session to engage with students in real-time."}
            </p>
            {!searchQuery && (
              <Link
                href="/instructor/webinars/create"
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
              >
                <Plus size={16} /> Create Webinar
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-500 dark:text-gray-400">
              <thead className="text-[10px] text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 font-black">
                <tr>
                  <th className="px-6 py-4">Webinar</th>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Countdown</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Registrations</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700 font-medium">
                {filteredWebinars.map((webinar) => (
                  <tr key={webinar.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900 dark:text-white mb-0.5">{webinar.title}</div>
                      <div className="text-[10px] text-gray-400">Slug: {webinar.slug}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-gray-900 dark:text-gray-300 font-bold">
                        <Calendar size={14} className="text-indigo-600" />
                        {new Date(webinar.scheduledDate || webinar.startTime).toLocaleDateString()}
                      </div>
                      <div className="text-[10px] text-gray-500 mt-0.5">
                        {new Date(webinar.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold text-[10px]">
                        <Clock size={12} />
                        {formatCountdown(webinar.startTime)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(webinar.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 font-bold text-gray-900 dark:text-gray-300">
                        <Users size={14} className="text-gray-400" />
                        {webinar._count?.registrations || 0} {webinar.maxParticipants ? `/ ${webinar.maxParticipants}` : ''}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/instructor/webinars/${webinar.id}`}
                        className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 font-bold bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1.5 rounded-lg inline-flex items-center transition-colors text-xs"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
