"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Video, Calendar, Bell, X, ArrowRight, Play } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";

export default function LiveClassNotificationListener() {
  const { user } = useAuth();
  const [activeNotification, setActiveNotification] = useState<any>(null);

  useEffect(() => {
    if (!user?.id) return;

    // Check active live classes on mount so pop-up shows everywhere in student portal
    api.get('/live-class/my')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        if (list.length > 0) {
          const active = list.find((c: any) => c.isLive || c.status === 'LIVE' || c.status === 'LIVE NOW') || list[0];
          if (active) {
            setActiveNotification({
              type: 'LIVE_CLASS_STARTED',
              liveClassId: active.id || active.roomName,
              courseId: active.courseId || 'c1',
              title: active.title || 'Live Interactive Class',
              teacher: active.teacher || 'Instructor Host',
              roomName: active.roomName || 'room-basics',
              joinUrl: `/student/live-room/${active.roomName || 'room-basics'}`,
            });
          }
        }
      })
      .catch(() => {});

    let socketInstance: any = null;

    try {
      const socketModule = 'socket.io-client';
      import(/* webpackIgnore: true */ socketModule)
        .then((mod: any) => {
          const io = mod?.io || mod?.default || mod;
          if (typeof io === 'function') {
            socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000/live-broadcast', {
              transports: ['websocket'],
            });

            // Join personal user socket room and course rooms
            socketInstance.emit('join-user-room', { userId: user.id });

            socketInstance.on('live-class-started', (data: any) => {
              console.log('🔴 Real-time Live Class Broadcast Received:', data);
              setActiveNotification({
                type: 'LIVE_CLASS_STARTED',
                liveClassId: data.liveClassId,
                courseId: data.courseId,
                title: data.title || 'Live Interactive Class',
                teacher: data.teacher || 'Instructor',
                roomName: data.roomName,
                joinUrl: `/student/live-room/${data.roomName || data.liveClassId}`,
              });
            });

            socketInstance.on('notification-received', (data: any) => {
              if (data.type === 'LIVE_CLASS' || data.type === 'LIVE_CLASS_SCHEDULED') {
                setActiveNotification({
                  type: data.type,
                  title: data.title,
                  message: data.message,
                  liveClassId: data.liveClassId,
                  courseId: data.courseId,
                  roomName: data.roomName,
                  joinUrl: `/student/live-room/${data.roomName || data.liveClassId}`,
                });
              }
            });
          }
        })
        .catch(() => {});
    } catch (_) {}

    return () => {
      if (socketInstance && typeof socketInstance.disconnect === 'function') {
        socketInstance.disconnect();
      }
    };
  }, [user?.id]);

  if (!activeNotification) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-bounce-short">
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 border-2 border-indigo-500/80 rounded-2xl shadow-2xl p-5 text-white backdrop-blur-xl relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute -top-12 -right-12 w-24 h-24 bg-red-500/30 rounded-full blur-2xl animate-pulse"></div>

        <button
          onClick={() => setActiveNotification(null)}
          className="absolute top-3 right-3 text-gray-400 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-all"
          title="Dismiss"
        >
          <X size={16} />
        </button>

        <div className="flex items-start gap-4">
          <div className="p-3 bg-red-600/90 text-white rounded-xl shadow-lg flex items-center justify-center animate-pulse shrink-0">
            <Video size={24} />
          </div>

          <div className="flex-1 pr-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 bg-red-500/20 text-red-400 border border-red-500/40 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                LIVE NOW
              </span>
              <span className="text-xs text-gray-300 font-medium">Class Alert</span>
            </div>

            <h4 className="font-bold text-base text-white line-clamp-1">
              {activeNotification.title}
            </h4>

            <p className="text-xs text-indigo-200 mt-1 line-clamp-2">
              Instructor <span className="font-semibold text-white">{activeNotification.teacher || 'Alpha'}</span> has started a live interactive session. Join now to participate!
            </p>

            <div className="mt-4 flex items-center gap-3">
              <Link
                href={activeNotification.joinUrl}
                onClick={() => setActiveNotification(null)}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg transition-all transform hover:scale-105"
              >
                <Play size={14} className="fill-white" />
                Join Live Class Now
              </Link>
              <button
                onClick={() => setActiveNotification(null)}
                className="text-xs text-gray-400 hover:text-white px-2 py-1"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
