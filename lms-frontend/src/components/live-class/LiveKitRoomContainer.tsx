"use client";

import React from "react";
import LiveKitRoom from "@/components/livekit/LiveKitRoom";

interface LiveKitRoomContainerProps {
  token: string;
  serverUrl: string;
  roomName: string;
  identity: string;
  userName?: string;
  isHost?: boolean;
  onLeave: () => void;
}

export default function LiveKitRoomContainer({
  token,
  serverUrl,
  roomName,
  identity,
  userName,
  isHost = false,
  onLeave,
}: LiveKitRoomContainerProps) {
  return (
    <LiveKitRoom
      token={token}
      serverUrl={serverUrl}
      roomName={roomName}
      userName={userName}
      onClose={onLeave}
      isHost={isHost}
    />
  );
}
