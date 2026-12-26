import { io, type Socket } from 'socket.io-client';
import { API_BASE } from './api';
import { token } from './session';

let socketInstance: Socket | null = null;
/** the secret the server has last been shown on this connection */
let shown = '';

export function getSocket(): Socket {
  if (!socketInstance) {
    socketInstance = io(API_BASE || undefined, {
      transports: ['polling', 'websocket'],
      // read on every attempt, so a reconnect after signing in proves the new account
      auth: (cb) => cb({ token: (shown = token()) }),
      reconnection: true,
      reconnectionDelay: 600,
      reconnectionDelayMax: 3000,
      reconnectionAttempts: Infinity,
    });
    // Signing in can finish while the handshake is still under way. Listening from the start, this runs before
    // anything else that waits for the connection, so a friend's room is never asked for namelessly.
    socketInstance.on('connect', () => {
      if (token() !== shown) proveSocket();
    });
  }
  return socketInstance;
}
/** Tells an open connection who is playing now. */
export function proveSocket() {
  if (socketInstance?.connected) socketInstance.emit('auth', (shown = token()));
}
