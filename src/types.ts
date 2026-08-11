export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  token: string;
}

export interface ImageItem {
  id: string;
  url: string;
  title: string;
  description: string;
  uploader: { id: string; name: string; avatar: string };
  uploadedAt: string;
  size: number;
  mimeType: string;
  source: "web" | "mobile";
}

export type FetchState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

export type SocketStatus = "connecting" | "connected" | "disconnected" | "error";
