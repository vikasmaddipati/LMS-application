"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import LiveKitRoom from "@/components/livekit/LiveKitRoom";

export default function StudentLiveKitRoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomName = (params?.roomName as string) || "lms-room-1";

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans">
      <LiveKitRoom
        roomName={roomName}
        onClose={() => {
          router.push("/student");
        }}
      />
    </div>
  );
}
