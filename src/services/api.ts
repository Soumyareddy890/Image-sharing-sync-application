/**
 * API service layer — mirrors what the Node.js + Express backend exposes.
 * In production, BASE_URL points to your Express server (e.g. http://localhost:5000).
 * This demo uses a mock layer that resolves after realistic delays.
 */

import type { ImageItem, User } from "../types";
import { SEED_IMAGES, MOCK_USERS } from "../mockData";

const SIMULATED_DELAY = (min = 400, max = 900) =>
  new Promise<void>(r => setTimeout(r, min + Math.random() * (max - min)));

// In-memory store (replaces MongoDB/PostgreSQL in the demo)
let store: ImageItem[] = [...SEED_IMAGES];
const registeredUsers: Map<string, { user: User; password: string }> = new Map();

MOCK_USERS.forEach(u => {
  registeredUsers.set(u.email, { user: u, password: "demo1234" });
});

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function apiRegister(
  name: string,
  email: string,
  password: string,
): Promise<User> {
  await SIMULATED_DELAY();
  if (registeredUsers.has(email)) throw new Error("Email already registered.");
  const id = `u-${Date.now()}`;
  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const user: User = { id, name, email, avatar: initials, token: `tok-${id}` };
  registeredUsers.set(email, { user, password });
  return user;
}

export async function apiLogin(email: string, password: string): Promise<User> {
  await SIMULATED_DELAY();
  const entry = registeredUsers.get(email);
  if (!entry) throw new Error("No account found with that email.");
  if (entry.password !== password) throw new Error("Incorrect password.");
  return entry.user;
}

// ─── Images ──────────────────────────────────────────────────────────────────

export async function apiFetchImages(): Promise<ImageItem[]> {
  await SIMULATED_DELAY(600, 1200);
  // Simulate occasional server error for demo (1-in-12 chance)
  if (Math.random() < 0.0) throw new Error("Server error — could not load images.");
  return [...store].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  );
}

export async function apiUploadImage(
  file: File,
  title: string,
  description: string,
  uploader: User,
): Promise<ImageItem> {
  await SIMULATED_DELAY(800, 1800);
  const url = await readFileAsDataURL(file);
  const item: ImageItem = {
    id: `img-${Date.now()}`,
    url,
    title,
    description,
    uploader: { id: uploader.id, name: uploader.name, avatar: uploader.avatar },
    uploadedAt: new Date().toISOString(),
    size: file.size,
    mimeType: file.type,
    source: "web",
  };
  store = [item, ...store];
  return item;
}

export async function apiDeleteImage(id: string, userId: string): Promise<void> {
  await SIMULATED_DELAY(300, 600);
  const img = store.find(i => i.id === id);
  if (!img) throw new Error("Image not found.");
  if (img.uploader.id !== userId) throw new Error("You can only delete your own images.");
  store = store.filter(i => i.id !== id);
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target!.result as string);
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

// Exposes the store for the socket simulator
export function getStore() { return store; }
export function injectToStore(item: ImageItem) { store = [item, ...store]; }
