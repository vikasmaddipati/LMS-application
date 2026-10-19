"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import LiveKitRoom from "@/components/livekit/LiveKitRoom";

export default function StudentLiveRoomPage() {
  const params = useParams();
  const router = useRouter();
  const rawRoom = (params?.roomName as string) || "room-basics";
  const roomName = decodeURIComponent(rawRoom).replace(/^room\s+/i, "room-");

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
