import { useState, useEffect, useCallback, useRef } from "react";
import type { ImageItem, User, FetchState, SocketStatus } from "../types";
import { apiFetchImages, apiUploadImage, apiDeleteImage } from "../services/api";
import { socketService } from "../services/socket";

export function useGallery(currentUser: User) {
  const [fetchState, setFetchState] = useState<FetchState<ImageItem[]>>({ status: "loading" });
  const [socketStatus, setSocketStatus] = useState<SocketStatus>("connecting");
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const toastTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // ── Load images ────────────────────────────────────────────────────────────
  const loadImages = useCallback(async () => {
    setFetchState({ status: "loading" });
    try {
      const data = await apiFetchImages();
      setFetchState({ status: "success", data });
    } catch (e) {
      setFetchState({ status: "error", message: (e as Error).message });
    }
  }, []);

  useEffect(() => { loadImages(); }, [loadImages]);

  // ── Socket.IO ──────────────────────────────────────────────────────────────
  useEffect(() => {
    socketService.onStatus(setSocketStatus);
    socketService.connect(currentUser.token);

    const handleNew = (img: ImageItem) => {
      setFetchState(prev => {
        if (prev.status !== "success") return prev;
        // Avoid duplicate if we emitted it ourselves
        if (prev.data.some(i => i.id === img.id)) return prev;
        return { status: "success", data: [img, ...prev.data] };
      });
      markNew(img.id);
    };

    const handleDelete = (id: string) => {
      setFetchState(prev => {
        if (prev.status !== "success") return prev;
        return { status: "success", data: prev.data.filter(i => i.id !== id) };
      });
    };

    socketService.onImageNew(handleNew);
    socketService.onImageDelete(handleDelete);

    return () => {
      socketService.offImageNew(handleNew);
      socketService.offImageDelete(handleDelete);
      socketService.disconnect();
    };
  }, [currentUser.token]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  function markNew(id: string) {
    setNewIds(prev => new Set([...prev, id]));
    const t = setTimeout(() => {
      setNewIds(prev => { const s = new Set(prev); s.delete(id); return s; });
      toastTimers.current.delete(id);
    }, 9000);
    toastTimers.current.set(id, t);
  }

  // ── Upload ─────────────────────────────────────────────────────────────────
  const uploadImage = useCallback(
    async (file: File, title: string, description: string) => {
      setUploading(true);
      setUploadError(null);
      try {
        const img = await apiUploadImage(file, title, description, currentUser);
        setFetchState(prev => {
          if (prev.status !== "success") return prev;
          return { status: "success", data: [img, ...prev.data] };
        });
        markNew(img.id);
        // Broadcast to other tabs / connected clients
        socketService.emitImageNew(img);
        return true;
      } catch (e) {
        setUploadError((e as Error).message);
        return false;
      } finally {
        setUploading(false);
      }
    },
    [currentUser],
  );

  // ── Delete ─────────────────────────────────────────────────────────────────
  const deleteImage = useCallback(
    async (id: string) => {
      setDeletingIds(prev => new Set([...prev, id]));
      try {
        await apiDeleteImage(id, currentUser.id);
        setFetchState(prev => {
          if (prev.status !== "success") return prev;
          return { status: "success", data: prev.data.filter(i => i.id !== id) };
        });
        socketService.emitImageDelete(id);
      } catch (e) {
        setDeletingIds(prev => { const s = new Set(prev); s.delete(id); return s; });
        throw e;
      }
    },
    [currentUser.id],
  );

  const images =
    fetchState.status === "success" ? fetchState.data : [];

  return {
    fetchState,
    images,
    socketStatus,
    newIds,
    deletingIds,
    uploading,
    uploadError,
    setUploadError,
    uploadImage,
    deleteImage,
    reload: loadImages,
  };
}
