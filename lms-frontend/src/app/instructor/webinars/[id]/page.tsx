"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Users, Calendar, Clock, Link as LinkIcon, Video, AlertCircle, CheckCircle2, PlayCircle, StopCircle, UserPlus, Trash, Copy } from "lucide-react";
import api from "@/lib/api";

import BackButton from "@/components/BackButton";

function WebinarCountdown({ startTime }: { startTime: string | Date }) {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number; isPassed: boolean }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPassed: false,
  });

  useEffect(() => {
    const update = () => {
      const diff = new Date(startTime).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true });
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        setTimeLeft({ days, hours, minutes, seconds, isPassed: false });
      }
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  if (timeLeft.isPassed) {
    return (
      <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-xs font-black flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span> Broadcast Time Reached / Live Now
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2 text-center p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900 rounded-2xl">
      <div>
        <p className="text-lg font-black text-indigo-900 dark:text-indigo-200">{timeLeft.days}</p>
        <p className="text-[10px] font-bold text-indigo-500 uppercase">Days</p>
      </div>
      <div>
        <p className="text-lg font-black text-indigo-900 dark:text-indigo-200">{timeLeft.hours}</p>
        <p className="text-[10px] font-bold text-indigo-500 uppercase">Hours</p>
      </div>
      <div>
        <p className="text-lg font-black text-indigo-900 dark:text-indigo-200">{timeLeft.minutes}</p>
        <p className="text-[10px] font-bold text-indigo-500 uppercase">Mins</p>
      </div>
      <div>
        <p className="text-lg font-black text-indigo-900 dark:text-indigo-200">{timeLeft.seconds}</p>
        <p className="text-[10px] font-bold text-indigo-500 uppercase">Secs</p>
      </div>
    </div>
  );
}

export default function ManageWebinar() {
  const { id } = useParams();
  const router = useRouter();
  const [webinar, setWebinar] = useState<any>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("details"); // details, registrations
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [webinarRes, regRes] = await Promise.all([
        api.get(`/webinars/${id}`),
        api.get(`/webinars/${id}/registrations`),
      ]);
      setWebinar(webinarRes.data);
      setRegistrations(regRes.data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (action: string) => {
    if (!confirm(`Are you sure you want to ${action.replace('-', ' ')} this webinar?`)) return;
    setActionLoading(true);
    try {
      await api.post(`/webinars/${id}/${action}`);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || `Failed to ${action}`);
    } finally {
      setActionLoading(false);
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
    return <span className={`px-3 py-1 text-sm font-semibold rounded-full ${map[status] || map.DRAFT}`}>{status}</span>;
  };

  if (loading) return <div className="p-8 text-center text-xs">Loading webinar details...</div>;
  if (!webinar) return <div className="p-8 text-center text-red-500 text-xs">Webinar not found.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 font-sans">
      <BackButton href="/instructor/webinars" />
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">{webinar.title}</h1>
            {getStatusBadge(webinar.status)}
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-2">
            <Calendar size={14} /> {new Date(webinar.scheduledDate || webinar.startTime).toLocaleDateString()}
            <span className="mx-1">•</span>
            <Clock size={14} /> {new Date(webinar.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(webinar.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          {webinar.status === 'DRAFT' && (
            <button
              onClick={() => handleStatusChange('open-registration')}
              disabled={actionLoading}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              Open Registration
            </button>
          )}
          
          {['REGISTRATION_OPEN', 'SCHEDULED', 'LIVE'].includes(webinar.status) && (
            <Link
              href={`/instructor/webinars/${id}/studio`}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              <Video size={18} /> Enter Studio
            </Link>
          )}

          {['DRAFT', 'SCHEDULED', 'REGISTRATION_OPEN'].includes(webinar.status) && (
            <button
              onClick={() => handleStatusChange('cancel')}
              disabled={actionLoading}
              className="border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20 px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              Cancel Event
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'details'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            Overview & Details
          </button>
          <button
            onClick={() => setActiveTab('registrations')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2 ${
              activeTab === 'registrations'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            Registrants
            <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 py-0.5 px-2 rounded-full text-xs">
              {webinar._count?.registrations || 0}
            </span>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'details' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Description</h3>
              <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{webinar.description || 'No description provided.'}</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Presenters</h3>
                <button className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
                  <UserPlus size={16} /> Add
                </button>
              </div>
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                <li className="py-3 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-sm">
                      {webinar.host?.firstName?.[0] || 'H'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{webinar.host?.firstName} {webinar.host?.lastName}</p>
                      <p className="text-xs text-gray-500">Host</p>
                    </div>
                  </div>
                </li>
                {webinar.presenters?.map((p: any) => (
                  <li key={p.id} className="py-3 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full flex items-center justify-center font-bold text-sm">
                        {p.user?.firstName?.[0] || 'P'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{p.user?.firstName} {p.user?.lastName}</p>
                        <p className="text-xs text-gray-500">{p.role}</p>
                      </div>
                    </div>
                    <button className="text-gray-400 hover:text-red-500"><Trash size={16} /></button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-3">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Clock size={16} className="text-indigo-600" /> Countdown to Broadcast
              </h3>
              <WebinarCountdown startTime={webinar.startTime} />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Event Links</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Registration Page</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={`${window.location.origin}/student/webinars/${webinar.id}`}
                      className="w-full text-sm px-3 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md text-gray-600 dark:text-gray-400"
                    />
                    <button className="p-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-md text-gray-600 dark:text-gray-300">
                      <Copy size={16} />
                    </button>
                  </div>
                </div>
                {webinar.joiningUrl && (
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">External Meeting Link</label>
                    <a href={webinar.joiningUrl} target="_blank" rel="noreferrer" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                      <LinkIcon size={14} /> Open Link
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Settings</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex justify-between">
                  <span className="text-gray-500">Max Participants</span>
                  <span className="font-medium text-gray-900 dark:text-white">{webinar.maxParticipants || 'Unlimited'}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-gray-500">Reg. Deadline</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {webinar.registrationDeadline ? new Date(webinar.registrationDeadline).toLocaleDateString() : 'None'}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-gray-500">Timezone</span>
                  <span className="font-medium text-gray-900 dark:text-white">{webinar.timezone}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'registrations' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          {registrations.length === 0 ? (
            <div className="p-12 text-center text-gray-500">No one has registered yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Name / Email</th>
                    <th className="px-6 py-4 font-semibold">Ref ID</th>
                    <th className="px-6 py-4 font-semibold">Reg. Status</th>
                    <th className="px-6 py-4 font-semibold">Attendance</th>
                    <th className="px-6 py-4 font-semibold">Registered At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {registrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900 dark:text-white">{reg.user?.firstName} {reg.user?.lastName}</div>
                        <div className="text-xs text-gray-500">{reg.user?.email}</div>
                      </td>
                      <td className="px-6 py-4 text-xs font-mono">{reg.referenceId}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          reg.registrationStatus === 'REGISTERED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {reg.registrationStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                         <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          reg.attendanceStatus === 'ATTENDED' ? 'bg-blue-100 text-blue-800' : 
                          reg.attendanceStatus === 'ABSENT' ? 'bg-gray-200 text-gray-600' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {reg.attendanceStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {new Date(reg.registeredAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
