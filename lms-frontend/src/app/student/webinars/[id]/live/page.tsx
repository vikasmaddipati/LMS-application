'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import LiveKitRoomContainer from '@/components/live-class/LiveKitRoomContainer';
import { ArrowLeft, Users, Radio, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function WebinarLiveViewer() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const [webinar, setWebinar] = useState<any>(null);
  const [tokenData, setTokenData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const webRes = await api.get(`/webinars/${id}`);
      setWebinar(webRes.data);
      
      const tokRes = await api.post(`/webinars/${id}/token`);
      setTokenData(tokRes.data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to connect to webinar.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-12 text-center">Connecting to live broadcast...</div>;
  if (error || !tokenData) return <div className="p-12 text-center text-red-500">{error || 'Could not get access token'}</div>;

  const isLive = webinar?.status === 'LIVE';

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-gray-900 text-white overflow-hidden -m-6">
      {/* Viewer Header */}
      <div className="h-14 border-b border-gray-800 bg-black flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <Link href={`/student/webinars/${id}`} className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-white">
            <ArrowLeft size={18} />
          </Link>
          <div className="flex flex-col">
            <h1 className="font-bold text-sm truncate max-w-[300px] md:max-w-md">{webinar?.title}</h1>
            <span className="text-xs text-gray-400">By {webinar?.host?.firstName} {webinar?.host?.lastName}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isLive ? (
            <span className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 bg-red-600/20 text-red-500 rounded-full animate-pulse border border-red-600/30">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> LIVE
            </span>
          ) : (
            <span className="text-xs font-bold px-2 py-1 bg-gray-800 text-gray-400 rounded-full border border-gray-700">WAITING FOR HOST</span>
          )}
        </div>
      </div>

      {/* Main Viewer Area */}
      <div className="flex-1 relative bg-black flex">
        {/* Video Area */}
        <div className="flex-1 relative">
          {isLive ? (
            <LiveKitRoomContainer 
              token={tokenData.token} 
              serverUrl={tokenData.serverUrl} 
              roomName={webinar?.title || `webinar-${id}`}
              identity={user?.id || 'student'}
              userName={`${user?.firstName || 'Student'} ${user?.lastName || ''}`}
              isHost={false}
              onLeave={() => router.push(`/student/webinars/${id}`)}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-900 to-black">
              <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6 animate-pulse shadow-lg shadow-primary-900/20">
                <Radio size={32} className="text-primary-500" />
              </div>
              <h2 className="text-xl font-bold mb-2">The webinar hasn't started yet</h2>
              <p className="text-gray-400 max-w-md">
                Please wait. The video stream will begin automatically as soon as the host goes live.
              </p>
            </div>
          )}
        </div>
        
        {/* Chat Sidebar (Placeholder for future) */}
        <div className="w-80 border-l border-gray-800 bg-gray-950 flex flex-col hidden md:flex">
          <div className="p-4 border-b border-gray-800 font-semibold flex items-center gap-2 text-sm">
            <MessageSquare size={16} /> Live Q&A
          </div>
          <div className="flex-1 p-4 flex flex-col items-center justify-center text-center text-gray-500 text-sm">
            <p>Chat is handled inside the video player controls.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
