import { useState } from "react";
import type { ImageItem, User } from "../types";

interface Props {
  image: ImageItem;
  currentUser: User;
  onDelete: (id: string) => Promise<void>;
  isNew?: boolean;
  isDeleting?: boolean;
}

export default function ImageCard({ image, currentUser, onDelete, isNew, isDeleting }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [lightbox, setLightbox] = useState(false);

  const isOwner = image.uploader.id === currentUser.id;

  function timeAgo(iso: string) {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "Just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation();
    setDeleteError("");
    try {
      await onDelete(image.id);
    } catch (err) {
      setDeleteError((err as Error).message);
      setTimeout(() => setDeleteError(""), 3000);
    }
  }

  return (
    <>
      <article
        className="rounded-xl overflow-hidden flex flex-col"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: "#161920",
          border: `1px solid ${isNew ? "#e8673c44" : "#2a2f3a"}`,
          transition: "transform 0.2s ease, box-shadow 0.2s ease, opacity 0.35s ease",
          transform: isDeleting ? "scale(0.94)" : hovered ? "translateY(-2px)" : "none",
          opacity: isDeleting ? 0 : 1,
          boxShadow: hovered ? "0 8px 28px rgba(0,0,0,0.5)" : "none",
          animation: isNew ? "fadeSlideUp 0.45s ease" : "none",
          pointerEvents: isDeleting ? "none" : "auto",
        }}
      >
        {/* Image */}
        <div
          className="relative overflow-hidden cursor-pointer"
          style={{ paddingBottom: "62.5%", background: "#1e2229" }}
          onClick={() => !imgError && setLightbox(true)}
        >
          {/* Loading skeleton */}
          {!loaded && !imgError && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border-2"
                style={{ borderColor: "#2a2f3a", borderTopColor: "#e8673c",
                  animation: "spin 0.8s linear infinite" }} />
            </div>
          )}

          {/* Error state */}
          {imgError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2"
              style={{ color: "#555d6e" }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" />
              </svg>
              <span style={{ fontSize: "0.75rem" }}>Failed to load</span>
            </div>
          )}

          <img
            src={image.url}
            alt={image.title}
            onLoad={() => setLoaded(true)}
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300"
            style={{ opacity: loaded && !imgError ? 1 : 0, transform: hovered ? "scale(1.04)" : "scale(1)" }}
          />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex gap-1.5">
            {isNew && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded"
                style={{ background: "#e8673c", color: "#fff", fontFamily: "'DM Mono', monospace" }}>
                LIVE
              </span>
            )}
            {image.source === "mobile" && (
              <span className="text-xs px-2 py-0.5 rounded flex items-center gap-1"
                style={{ background: "rgba(0,0,0,0.55)", color: "#8b91a0", backdropFilter: "blur(4px)" }}>
                📱 mobile
              </span>
            )}
          </div>

          {/* Delete — visible to owner on hover */}
          {isOwner && hovered && !isDeleting && (
            <button
              onClick={handleDelete}
              className="absolute top-2 right-2 w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "rgba(232,92,92,0.88)", color: "#fff", cursor: "pointer",
                backdropFilter: "blur(4px)" }}
              title="Delete image"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6" />
              </svg>
            </button>
          )}

          {isDeleting && (
            <div className="absolute inset-0 flex items-center justify-center"
              style={{ background: "rgba(13,15,20,0.6)" }}>
              <div className="w-6 h-6 rounded-full border-2"
                style={{ borderColor: "#2a2f3a", borderTopColor: "#e85c5c",
                  animation: "spin 0.8s linear infinite" }} />
            </div>
          )}
        </div>

        {/* Meta */}
        <div className="p-4 flex flex-col gap-2 flex-1">
          <h3 className="font-medium leading-snug line-clamp-1" style={{ color: "#f0f2f5", fontSize: "0.9375rem" }}>
            {image.title}
          </h3>
          {image.description && (
            <p className="line-clamp-2" style={{ color: "#8b91a0", fontSize: "0.8125rem", lineHeight: 1.55 }}>
              {image.description}
            </p>
          )}
          {deleteError && (
            <p style={{ color: "#e85c5c", fontSize: "0.75rem" }}>{deleteError}</p>
          )}
          <div className="flex items-center justify-between mt-auto pt-3"
            style={{ borderTop: "1px solid #2a2f3a" }}>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: "#e8673c", color: "#fff" }}>
                {image.uploader.avatar}
              </div>
              <span style={{ color: "#8b91a0", fontSize: "0.75rem" }}>{image.uploader.name}</span>
            </div>
            <span style={{ color: "#555d6e", fontSize: "0.75rem", fontFamily: "'DM Mono', monospace" }}>
              {timeAgo(image.uploadedAt)}
            </span>
          </div>
        </div>
      </article>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.9)", backdropFilter: "blur(8px)" }}
          onClick={() => setLightbox(false)}
        >
          <div className="relative max-w-4xl w-full rounded-2xl overflow-hidden"
            style={{ background: "#161920", border: "1px solid #2a2f3a" }}
            onClick={e => e.stopPropagation()}>
            <img src={image.url} alt={image.title} className="w-full object-contain" style={{ maxHeight: "75vh" }} />
            <div className="flex items-start justify-between p-5" style={{ borderTop: "1px solid #2a2f3a" }}>
              <div>
                <p style={{ color: "#f0f2f5", fontWeight: 600, fontSize: "1rem" }}>{image.title}</p>
                {image.description && (
                  <p style={{ color: "#8b91a0", fontSize: "0.875rem", marginTop: 4 }}>{image.description}</p>
                )}
                <p style={{ color: "#555d6e", fontSize: "0.75rem", marginTop: 8, fontFamily: "'DM Mono', monospace" }}>
                  {image.uploader.name} · {timeAgo(image.uploadedAt)} ·{" "}
                  {image.source === "mobile" ? "📱 mobile" : "🌐 web"}
                </p>
              </div>
              <button onClick={() => setLightbox(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center ml-4 flex-shrink-0"
                style={{ background: "#1e2229", color: "#8b91a0", cursor: "pointer" }}>✕</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}
