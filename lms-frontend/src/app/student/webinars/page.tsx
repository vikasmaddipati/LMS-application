"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Calendar, Clock, Video, Users, CheckCircle2 } from "lucide-react";
import api from "@/lib/api";
import BackButton from "@/components/ui/BackButton";

export default function StudentWebinars() {
  const [activeTab, setActiveTab] = useState("discover"); // discover, my-webinars
  const [webinars, setWebinars] = useState<any[]>([]);
  const [myWebinars, setMyWebinars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "discover") {
        const res = await api.get("/webinars/browse");
        setWebinars(res.data.items || []);
      } else {
        const res = await api.get("/webinars/my");
        setMyWebinars(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderWebinarCard = (webinar: any, isMyWebinar: boolean) => (
    <div key={webinar.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col transition-all hover:shadow-md">
      <div className="h-2 bg-primary-500"></div>
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
            webinar.status === 'LIVE' ? 'bg-red-100 text-red-800 animate-pulse' :
            webinar.status === 'REGISTRATION_OPEN' ? 'bg-purple-100 text-purple-800' :
            webinar.status === 'COMPLETED' ? 'bg-gray-100 text-gray-800' :
            'bg-blue-100 text-blue-800'
          }`}>
            {webinar.status.replace('_', ' ')}
          </span>
          {isMyWebinar && (
            <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
              <CheckCircle2 size={12} /> Registered
            </span>
          )}
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">{webinar.title}</h3>
        
        <div className="space-y-2 mb-6 flex-1">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Calendar size={16} className="text-gray-400" />
            <span>{new Date(webinar.scheduledDate).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Clock size={16} className="text-gray-400" />
            <span>{new Date(webinar.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({webinar.timezone})</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Users size={16} className="text-gray-400" />
            <span>Host: {webinar.host?.firstName} {webinar.host?.lastName}</span>
          </div>
        </div>

        <Link
          href={`/student/webinars/${webinar.id}`}
          className="w-full block text-center bg-gray-50 hover:bg-primary-50 text-gray-900 dark:text-white dark:bg-gray-700 dark:hover:bg-gray-600 font-medium py-2.5 rounded-lg transition-colors border border-gray-200 dark:border-gray-600"
        >
          View Details
        </Link>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <BackButton href="/student" />
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Live Webinars</h1>
        <p className="text-gray-500 dark:text-gray-400">Discover and join upcoming live sessions and masterclasses.</p>
      </div>

      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('discover')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'discover'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            Discover
          </button>
          <button
            onClick={() => setActiveTab('my-webinars')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'my-webinars'
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            My Registrations
          </button>
        </nav>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading...</div>
      ) : activeTab === 'discover' ? (
        webinars.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-400 mx-auto mb-4">
              <Video size={32} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No upcoming webinars</h3>
            <p className="text-gray-500 dark:text-gray-400">Check back later for new live sessions.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {webinars.map(w => renderWebinarCard(w, false))}
          </div>
        )
      ) : (
        myWebinars.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-400 mx-auto mb-4">
              <Calendar size={32} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No registrations</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">You haven't registered for any upcoming webinars yet.</p>
            <button
              onClick={() => setActiveTab('discover')}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Browse Webinars &rarr;
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myWebinars.map(w => renderWebinarCard(w, true))}
          </div>
        )
      )}
    </div>
  );
}
