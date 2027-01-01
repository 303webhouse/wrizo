import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { later } from '../../components/later';
import { closeRoom, useRoom, useRoomOn, type RoomOpen } from './roomDoor';

// THE PROJECT ROOM'S PLACE (build step 3's last slice, T3; Fable, Dec 9, 1:19 pm): one host beside the routes (never around them), so it cannot move or unmount a page. The room itself is ProjectRoomView.tsx, a part that waits until it is opened (Jan 1).
const ProjectRoomView = later(8, () => import('./ProjectRoomView').then((m) => m.ProjectRoomView), () => closeRoom());

export function ProjectRoomHost() {
  const room = useRoom();
  const on = useRoomOn();
  const { pathname } = useLocation();
  // the room is bound to the screen it was opened over; it is closed on leaving it, never merely because the route has not arrived there yet
  const reached = useRef<RoomOpen | null>(null);
  useEffect(() => {
    if (!room) return;
    if (!on) { closeRoom(); return; }
    if (pathname === room.at) reached.current = room;
    else if (reached.current === room) closeRoom();
  }, [room, on, pathname]);
  if (!room || !on || pathname !== room.at) return null;
  return <ProjectRoomView key={room.drawerId} room={room} />;
}
