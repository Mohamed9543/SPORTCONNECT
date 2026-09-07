import { io, Socket } from 'socket.io-client';
import { ACCESS_TOKEN_KEY } from './api';

const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

let socket: Socket | null = null;

export function getSocket(): Socket {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (!socket) {
    socket = io(SOCKET_URL, { auth: { token }, autoConnect: false });
  }
  socket.auth = { token };
  if (!socket.connected) socket.connect();
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
