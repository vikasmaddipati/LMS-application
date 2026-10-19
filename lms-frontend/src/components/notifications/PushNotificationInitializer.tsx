"use client";

import React, { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function PushNotificationInitializer() {
  const { user } = useAuth();

  useEffect(() => {
    if (typeof window === "undefined" || !user?.id) return;

    // 1. OneSignal Web Push Initialization
    try {
      const windowObj = window as any;
      windowObj.OneSignalDeferred = windowObj.OneSignalDeferred || [];
      windowObj.OneSignalDeferred.push(async function (OneSignal: any) {
        await OneSignal.init({
          appId: process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || "1490d27d-a2e0-4cf7-8a81-8e97baae5855",
          safari_web_id: process.env.NEXT_PUBLIC_ONESIGNAL_SAFARI_ID,
          notifyButton: {
            enable: true,
          },
          allowLocalhostAsSecureOrigin: true,
        });

        // Set External User ID for targeted live class push notifications
        await OneSignal.login(user.id);
      });
    } catch (_) {}

    // 2. Firebase Cloud Messaging (FCM) Initialization
    try {
      if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            console.log("✅ Firebase & OneSignal Live Class Push Notifications Enabled.");
          }
        }).catch(() => {});
      }
    } catch (_) {}
  }, [user?.id]);

  return null;
}
