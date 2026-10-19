import LiveKitRoomClient from './LiveKitRoomClient';

export function generateStaticParams() {
  return [
    { roomName: 'room-fs-101' },
    { roomName: 'lms-room-1' },
    { roomName: 'default' },
  ];
}

export default function Page() {
  return <LiveKitRoomClient />;
}
