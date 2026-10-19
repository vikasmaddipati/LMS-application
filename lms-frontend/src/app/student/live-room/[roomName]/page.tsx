import StudentLiveRoomClient from './StudentLiveRoomClient';

export function generateStaticParams() {
  return [
    { roomName: 'room-fs-101' },
    { roomName: 'room-basics' },
    { roomName: 'default' },
  ];
}

export default function Page() {
  return <StudentLiveRoomClient />;
}
