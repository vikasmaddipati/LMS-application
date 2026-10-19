"use client";

import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { Video, X, Play, BookOpen } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";

export default function LiveClassNotificationListener() {
  const { user } = useAuth();
  const [activeNotification, setActiveNotification] = useState<any>(null);
  const dismissedRoomsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!user?.id) return;

    let pollInterval: NodeJS.Timeout | null = null;

    // Check active live classes on mount & gently in background (only when token exists)
    const checkActiveLiveClasses = async () => {
      const token = typeof window !== 'undefined'
        ? (sessionStorage.getItem('lms_access_token') || sessionStorage.getItem('lms_token') || localStorage.getItem('lms_access_token') || localStorage.getItem('lms_token'))
        : null;
      if (!token) return;

      try {
        const res = await api.get('/live-class/my');
        const list = Array.isArray(res.data)
          ? res.data
          : (res.data?.live || res.data?.liveNow || res.data?.data || []);
        if (list.length > 0) {
          const active = list.find(
            (c: any) =>
              (c.isLive || c.status === 'LIVE' || c.status === 'LIVE NOW') &&
              !dismissedRoomsRef.current.has(c.roomName || c.id)
          );
          if (active) {
            const roomKey = active.roomName || active.id;
            setActiveNotification((prev: any) => {
              if (prev && (prev.roomName === roomKey || prev.liveClassId === (active.id || roomKey))) {
                return prev;
              }
              return {
                type: 'LIVE_CLASS_STARTED',
                liveClassId: active.id || roomKey,
                courseId: active.courseId || 'c1',
                courseName: active.course || active.courseTitle || 'Web Development',
                title: active.title || 'Live Interactive Class',
                teacher: active.teacher || active.instructor || 'Instructor Host',
                roomName: roomKey,
                joinUrl: `/student/live-classes?room=${encodeURIComponent(roomKey)}`,
              };
            });
          }
        }
      } catch (err: any) {
        // If unauthenticated or token expired, gracefully stop polling to prevent console 401 spam
        if (err?.response?.status === 401 || err?.status === 401) {
          if (pollInterval) {
            clearInterval(pollInterval);
            pollInterval = null;
          }
        }
      }
    };

    checkActiveLiveClasses();
    pollInterval = setInterval(checkActiveLiveClasses, 60000);
    window.addEventListener('focus', checkActiveLiveClasses);

    let socketInstance: any = null;

    try {
      const socketModule = 'socket.io-client';
      import(/* webpackIgnore: true */ socketModule)
        .then((mod: any) => {
          const io = mod?.io || mod?.default || mod;
          if (typeof io === 'function') {
            const rawSocketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || (typeof window !== "undefined" && window.location.hostname.endsWith("zerosyntax.in") ? "https://api.lms.zerosyntax.in" : "http://localhost:5000");
            const cleanSocketUrl = rawSocketUrl.replace(/\/+$/, "").replace(/\/live-broadcast$/, "");
            socketInstance = io(`${cleanSocketUrl}/live-broadcast`, {
              transports: ['websocket', 'polling'],
              reconnectionAttempts: 5,
            });

            // Join personal user socket room
            socketInstance.emit('join-user-room', { userId: user.id });

            const handleLiveClassStarted = (data: any) => {
              if (!data) return;
              const roomKey = data.roomName || data.liveClassId;
              if (dismissedRoomsRef.current.has(roomKey)) return;

              console.log('🔴 Real-time Live Class Broadcast Received:', data);
              setActiveNotification({
                type: 'LIVE_CLASS_STARTED',
                liveClassId: data.liveClassId,
                courseId: data.courseId,
                courseName: data.courseName || data.courseTitle || 'Web Development',
                title: data.title || 'Live Interactive Class',
                teacher: data.teacher || 'Your Teacher',
                roomName: roomKey,
                joinUrl: `/student/live-classes?room=${encodeURIComponent(roomKey)}`,
              });
            };

            socketInstance.on('live-class-started', handleLiveClassStarted);

            socketInstance.on('notification-received', (data: any) => {
              if (data?.type === 'LIVE_CLASS') {
                const roomKey = data.roomName || data.liveClassId;
                if (dismissedRoomsRef.current.has(roomKey)) return;

                setActiveNotification({
                  type: 'LIVE_CLASS_STARTED',
                  title: data.title || 'Your teacher has started a live class. Join now.',
                  message: data.message,
                  courseName: data.courseName || 'Web Development',
                  liveClassId: data.liveClassId,
                  courseId: data.courseId,
                  roomName: roomKey,
                  joinUrl: `/student/live-classes?room=${encodeURIComponent(roomKey)}`,
                });
              }
            });
          }
        })
        .catch(() => {});
    } catch (_) {}

    return () => {
      if (pollInterval) clearInterval(pollInterval);
      window.removeEventListener('focus', checkActiveLiveClasses);
      if (socketInstance && typeof socketInstance.disconnect === 'function') {
        socketInstance.disconnect();
      }
    };
  }, [user?.id]);

  const handleDismiss = () => {
    if (activeNotification?.roomName) {
      dismissedRoomsRef.current.add(activeNotification.roomName);
    }
    setActiveNotification(null);
  };

  if (!activeNotification) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-bounce-short">
      <div className="bg-gradient-to-r from-gray-900 via-indigo-950 to-gray-900 border-2 border-indigo-500 rounded-3xl shadow-2xl p-5 text-white backdrop-blur-2xl relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute -top-12 -right-12 w-28 h-28 bg-red-500/30 rounded-full blur-2xl animate-pulse"></div>

        <button
          onClick={handleDismiss}
          className="absolute top-3 right-3 text-gray-400 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-all cursor-pointer"
          title="Dismiss"
        >
          <X size={16} />
        </button>

        <div className="flex items-start gap-4">
          <div className="p-3 bg-red-600 text-white rounded-2xl shadow-xl flex items-center justify-center animate-pulse shrink-0">
            <Video size={24} />
          </div>

          <div className="flex-1 pr-4 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-red-500/20 text-red-400 border border-red-500/40 text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                LIVE NOW
              </span>
              {activeNotification.courseName && (
                <span className="inline-flex items-center gap-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold px-2 py-0.5 rounded-lg truncate max-w-[170px]">
                  <BookOpen size={10} /> {activeNotification.courseName}
                </span>
              )}
            </div>

            <h4 className="font-extrabold text-sm text-white line-clamp-1">
              Your teacher has started a live class. Join now.
            </h4>

            <p className="text-xs text-indigo-200 line-clamp-2">
              <span className="font-bold text-white">{activeNotification.teacher || 'Instructor'}</span> is live for <span className="font-semibold text-emerald-300">{activeNotification.courseName || activeNotification.title}</span>. Click below to join directly.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <Link
                href={activeNotification.joinUrl}
                onClick={handleDismiss}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 text-white text-xs font-black px-4 py-2.5 rounded-xl shadow-lg transition-all transform hover:scale-[1.02] cursor-pointer"
              >
                <Play size={14} className="fill-white" />
                Join Live Classroom Now
              </Link>
              <button
                onClick={handleDismiss}
                className="text-xs text-gray-400 hover:text-white px-2 py-1 cursor-pointer font-bold"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
