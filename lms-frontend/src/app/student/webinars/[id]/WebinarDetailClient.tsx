"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, Users, Video, AlertCircle, CheckCircle2, PlayCircle, StopCircle, Info, ExternalLink } from "lucide-react";
import api from "@/lib/api";

export default function StudentWebinarDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [webinar, setWebinar] = useState<any>(null);
  const [myRegistration, setMyRegistration] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [webinarRes, myRegRes] = await Promise.all([
        api.get(`/webinars/${id}`),
        api.get("/webinars/my").catch(() => ({ data: [] })),
      ]);
      
      setWebinar(webinarRes.data);
      
      // Find my registration
      const reg = myRegRes.data?.find((w: any) => w.id === id);
      setMyRegistration(reg || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setActionLoading(true);
    try {
      await api.post(`/webinars/${id}/register`);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to register for webinar");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!confirm("Are you sure you want to cancel your registration?")) return;
    setActionLoading(true);
    try {
      await api.delete(`/webinars/${id}/register`);
      await fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to cancel registration");
    } finally {
      setActionLoading(false);
    }
  };

  const handleJoin = async () => {
    try {
      setActionLoading(true);
      await api.post(`/webinars/${id}/join`);
      if (webinar.joiningUrl) {
        window.open(webinar.joiningUrl, "_blank");
      } else {
        router.push(`/student/webinars/${id}/live`);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to join webinar. Please ensure you are registered.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="p-12 text-center text-gray-500">Loading details...</div>;
  if (!webinar) return <div className="p-12 text-center text-red-500">Webinar not found.</div>;

  const isLive = webinar.status === 'LIVE';
  const isCompleted = webinar.status === 'COMPLETED';
  const isCancelled = ['CANCELLED', 'POSTPONED'].includes(webinar.status);
  const canRegister = ['REGISTRATION_OPEN', 'SCHEDULED'].includes(webinar.status);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link
        href="/student/webinars"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        <ArrowLeft size={16} /> Back to Webinars
      </Link>

      {myRegistration && !isCancelled && !isCompleted && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle2 className="text-green-500 mt-0.5" size={20} />
          <div>
            <h4 className="font-semibold text-green-800 dark:text-green-300">You are registered!</h4>
            <p className="text-sm text-green-700 dark:text-green-400">Reference ID: {myRegistration.referenceId}</p>
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="text-red-500 mt-0.5" size={20} />
          <div>
            <h4 className="font-semibold text-red-800 dark:text-red-300">Webinar Cancelled</h4>
            <p className="text-sm text-red-700 dark:text-red-400">This webinar has been cancelled by the host.</p>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-primary-600 to-indigo-600"></div>
        
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-8">
            
            {/* Left Col - Details */}
            <div className="flex-1 space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    isLive ? 'bg-red-100 text-red-800 animate-pulse' :
                    isCompleted ? 'bg-gray-100 text-gray-800' :
                    'bg-primary-100 text-primary-800'
                  }`}>
                    {webinar.status.replace('_', ' ')}
                  </span>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">{webinar.title}</h1>
                <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{webinar.description}</p>
              </div>

              <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Hosted by</h3>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-lg">
                    {webinar.host?.firstName?.[0]}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{webinar.host?.firstName} {webinar.host?.lastName}</p>
                    <p className="text-sm text-gray-500">Host</p>
                  </div>
                </div>
              </div>

              {webinar.presenters && webinar.presenters.length > 0 && (
                <div className="pt-4">
                  <p className="text-sm font-medium text-gray-500 mb-2">Guest Presenters</p>
                  <ul className="space-y-3">
                    {webinar.presenters.map((p: any) => (
                      <li key={p.id} className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center font-medium text-sm">
                          {p.user?.firstName?.[0]}
                        </div>
                        <span className="text-sm text-gray-700 dark:text-gray-300">{p.user?.firstName} {p.user?.lastName}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right Col - Card */}
            <div className="w-full md:w-80 shrink-0">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600 sticky top-24 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                    <Calendar className="mt-0.5 text-primary-600" size={20} />
                    <div>
                      <p className="font-medium">{new Date(webinar.scheduledDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                    <Clock className="mt-0.5 text-primary-600" size={20} />
                    <div>
                      <p className="font-medium">
                        {new Date(webinar.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(webinar.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">{webinar.timezone}</p>
                    </div>
                  </div>

                  {webinar.maxParticipants && (
                    <div className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                      <Users className="mt-0.5 text-primary-600" size={20} />
                      <div>
                        <p className="font-medium">Limited Seats</p>
                        <p className="text-xs text-gray-500 mt-0.5">Capacity: {webinar.maxParticipants}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-gray-200 dark:border-gray-600">
                  {isLive && myRegistration ? (
                    <button
                      onClick={handleJoin}
                      className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-bold transition-colors shadow-lg shadow-red-600/20"
                    >
                      <PlayCircle size={20} /> Join Live Webinar
                    </button>
                  ) : isLive && !myRegistration ? (
                    <div className="text-center p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm text-gray-600 dark:text-gray-400">
                      Webinar is live, but you are not registered.
                    </div>
                  ) : isCompleted && webinar.recordingAvailable ? (
                    <a
                      href={webinar.recordingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-bold transition-colors"
                    >
                      <Video size={20} /> Watch Recording
                    </a>
                  ) : isCompleted ? (
                    <div className="text-center p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm text-gray-600 dark:text-gray-400">
                      Webinar has ended.
                    </div>
                  ) : myRegistration && !isCancelled ? (
                    <div className="space-y-3">
                      <div className="text-center p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-800 dark:text-indigo-300 rounded-xl text-xs font-bold border border-indigo-100 dark:border-indigo-900">
                        <Clock size={16} className="mx-auto mb-1 text-indigo-600" />
                        Starts: {new Date(webinar.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({new Date(webinar.scheduledDate || webinar.startTime).toLocaleDateString()})
                        <div className="mt-2 text-sm font-black text-indigo-700 dark:text-indigo-200">
                          {Math.max(0, Math.floor((new Date(webinar.startTime).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))}d{" "}
                          {Math.max(0, Math.floor(((new Date(webinar.startTime).getTime() - Date.now()) / (1000 * 60 * 60)) % 24))}h{" "}
                          {Math.max(0, Math.floor(((new Date(webinar.startTime).getTime() - Date.now()) / (1000 * 60)) % 60))}m remaining
                        </div>
                      </div>
                      <div className="text-center p-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-lg text-xs font-medium">
                        You're all set! Live room opens when scheduled broadcast begins.
                      </div>
                      <button
                        onClick={handleCancelRegistration}
                        disabled={actionLoading}
                        className="w-full text-center text-xs text-red-600 hover:text-red-700 font-medium py-1.5 disabled:opacity-50"
                      >
                        Cancel my registration
                      </button>
                    </div>
                  ) : canRegister ? (
                    <button
                      onClick={handleRegister}
                      disabled={actionLoading}
                      className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-bold transition-colors shadow-lg shadow-primary-600/20 disabled:opacity-50"
                    >
                      {actionLoading ? "Registering..." : "Register Now"}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
