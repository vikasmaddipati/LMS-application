'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import LiveKitRoomContainer from '@/components/live-class/LiveKitRoomContainer';
import { ArrowLeft, Users, PlayCircle, StopCircle, Radio } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';

export default function WebinarStudio() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const [webinar, setWebinar] = useState<any>(null);
  const [tokenData, setTokenData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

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
      setError(err.response?.data?.message || 'Failed to load studio.');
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

  if (loading) return <div className="p-12 text-center">Loading Webinar Studio...</div>;
  if (error || !tokenData) return <div className="p-12 text-center text-red-500">{error || 'Could not get token'}</div>;

  const isLive = webinar?.status === 'LIVE';

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-gray-900 text-white overflow-hidden -m-6">
      {/* Studio Header */}
      <div className="h-16 border-b border-gray-800 bg-black flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <Link href={`/instructor/webinars/${id}`} className="p-2 hover:bg-gray-800 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-bold text-lg truncate max-w-[300px]">{webinar?.title}</h1>
            {isLive ? (
              <span className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 bg-red-600/20 text-red-500 rounded-full animate-pulse border border-red-600/30">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> LIVE
              </span>
            ) : (
              <span className="text-xs font-bold px-2 py-1 bg-gray-800 text-gray-400 rounded-full">OFFLINE</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-400 bg-gray-800/50 px-3 py-1.5 rounded-lg border border-gray-700">
            <Users size={16} /> 
            <span>{webinar?._count?.registrations || 0} Registered</span>
          </div>

          {!isLive && webinar?.status !== 'COMPLETED' && (
            <Button 
              onClick={() => handleStatusChange('start')}
              disabled={actionLoading}
              className="bg-red-600 hover:bg-red-700 text-white gap-2"
            >
              <Radio size={18} /> Start Broadcast
            </Button>
          )}

          {isLive && (
            <Button 
              onClick={() => handleStatusChange('end')}
              disabled={actionLoading}
              variant="destructive"
              className="gap-2"
            >
              <StopCircle size={18} /> End Broadcast
            </Button>
          )}
        </div>
      </div>

      {/* Main Studio Area */}
      <div className="flex-1 relative bg-black/95">
        {isLive ? (
          <LiveKitRoomContainer 
            token={tokenData.token} 
            serverUrl={tokenData.serverUrl} 
            roomName={webinar?.title || `webinar-${id}`}
            identity={user?.id || 'instructor'}
            userName={`${user?.firstName || 'Instructor'} ${user?.lastName || ''}`}
            isHost={true}
            onLeave={() => router.push(`/instructor/webinars/${id}`)}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
            <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mb-6 border-4 border-gray-700">
              <Radio size={40} className="text-gray-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Studio is Offline</h2>
            <p className="text-gray-400 max-w-md mb-8">
              You are currently in the pre-broadcast waiting area. Click "Start Broadcast" when you are ready to go live to your registered students.
            </p>
            {webinar?.status !== 'COMPLETED' && (
              <Button 
                onClick={() => handleStatusChange('start')}
                disabled={actionLoading}
                size="lg"
                className="bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-900/20 gap-2"
              >
                <PlayCircle size={20} /> Go Live Now
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
