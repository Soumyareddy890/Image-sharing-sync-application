/**
 * Socket.IO client service — simulates the real-time layer.
 *
 * Production usage (install socket.io-client):
 *   import { io } from "socket.io-client";
 *   const socket = io("http://localhost:5000", { auth: { token } });
 *
 * Server emits:
 *   "image:new"    — { image: ImageItem }  when mobile uploads
 *   "image:delete" — { id: string }        when owner deletes
 *
 * Client emits:
 *   "image:new"    — after uploading via REST (so other web tabs sync)
 *   "image:delete" — after deleting via REST
 *
 * This file replicates that contract with timers so the demo works standalone.
 */

import type { ImageItem, SocketStatus } from "../types";
import { MOBILE_PUSH_QUEUE } from "../mockData";
import { injectToStore } from "./api";

type ImageNewHandler = (image: ImageItem) => void;
type ImageDeleteHandler = (id: string) => void;
type StatusHandler = (s: SocketStatus) => void;

interface SocketService {
  connect: (token: string) => void;
  disconnect: () => void;
  onStatus: (h: StatusHandler) => void;
  onImageNew: (h: ImageNewHandler) => void;
  onImageDelete: (h: ImageDeleteHandler) => void;
  offImageNew: (h: ImageNewHandler) => void;
  offImageDelete: (h: ImageDeleteHandler) => void;
  emitImageNew: (image: ImageItem) => void;
  emitImageDelete: (id: string) => void;
}

const newHandlers = new Set<ImageNewHandler>();
const deleteHandlers = new Set<ImageDeleteHandler>();
const statusHandlers = new Set<StatusHandler>();

let pushTimer: ReturnType<typeof setInterval> | null = null;
let pushIndex = 0;

function broadcastStatus(s: SocketStatus) {
  statusHandlers.forEach(h => h(s));
}

function broadcastNew(img: ImageItem) {
  newHandlers.forEach(h => h(img));
}

function broadcastDelete(id: string) {
  deleteHandlers.forEach(h => h(id));
}

function startMobilePushSimulation() {
  if (pushTimer) return;
  pushIndex = 0;

  pushTimer = setInterval(() => {
    if (pushIndex >= MOBILE_PUSH_QUEUE.length) {
      clearInterval(pushTimer!);
      pushTimer = null;
      return;
    }
    const base = MOBILE_PUSH_QUEUE[pushIndex++];
    const item: ImageItem = {
      ...base,
      id: `mob-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    injectToStore(item);
    broadcastNew(item);
  }, 20000); // every 20 s
}

export const socketService: SocketService = {
  connect(token) {
    broadcastStatus("connecting");
    // Simulate handshake delay
    setTimeout(() => {
      if (!token) { broadcastStatus("error"); return; }
      broadcastStatus("connected");
      startMobilePushSimulation();
    }, 800);
  },

  disconnect() {
    if (pushTimer) { clearInterval(pushTimer); pushTimer = null; }
    broadcastStatus("disconnected");
  },

  onStatus: h => statusHandlers.add(h),
  onImageNew: h => newHandlers.add(h),
  onImageDelete: h => deleteHandlers.add(h),
  offImageNew: h => newHandlers.delete(h),
  offImageDelete: h => deleteHandlers.delete(h),

  // Called by the web client after REST upload so other tabs would sync
  emitImageNew(image) { broadcastNew(image); },
  emitImageDelete(id) { broadcastDelete(id); },
};
