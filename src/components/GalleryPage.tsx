import { useState } from "react";
import type { User, SocketStatus } from "../types";
import { useGallery } from "../hooks/useGallery";
import ImageCard from "./ImageCard";
import UploadModal from "./UploadModal";

interface Props {
  currentUser: User;
  onLogout: () => void;
}

const PAGE_SIZE = 6;

export default function GalleryPage({ currentUser, onLogout }: Props) {
  const {
    fetchState, images, socketStatus, newIds, deletingIds,
    uploading, uploadError, setUploadError,
    uploadImage, deleteImage, reload,
  } = useGallery(currentUser);

  const [showUpload, setShowUpload] = useState(false);
  const [search, setSearch] = useState("");
  const [filterSource, setFilterSource] = useState<"all" | "web" | "mobile">("all");
  const [page, setPage] = useState(1);
  const [toasts, setToasts] = useState<{ id: number; msg: string; type: "success" | "info" | "error" }[]>([]);

  function toast(msg: string, type: "success" | "info" | "error" = "success") {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4500);
  }

  async function handleUpload(file: File, title: string, description: string) {
    const ok = await uploadImage(file, title, description);
    if (ok) toast("Image uploaded successfully!");
    return ok;
  }

  async function handleDelete(id: string) {
    await deleteImage(id);
    toast("Image deleted.", "info");
  }

  const filtered = images.filter(img => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      img.title.toLowerCase().includes(q) ||
      img.description.toLowerCase().includes(q) ||
      img.uploader.name.toLowerCase().includes(q);
    const matchSource = filterSource === "all" || img.source === filterSource;
    return matchSearch && matchSource;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pg = Math.min(page, totalPages);
  const paged = filtered.slice((pg - 1) * PAGE_SIZE, pg * PAGE_SIZE);

  function handleSearch(v: string) { setSearch(v); setPage(1); }
  function handleFilter(v: "all" | "web" | "mobile") { setFilterSource(v); setPage(1); }

  return (
    <div style={{ minHeight: "100vh", background: "#0d0f14" }}>
      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-40 flex items-center justify-between px-5 py-3.5"
        style={{ background: "rgba(13,15,20,0.92)", backdropFilter: "blur(14px)",
          borderBottom: "1px solid #2a2f3a" }}>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: "#e8673c" }}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
              <path d="M2 12L6 7L9 10L12 6L14 12H2Z" fill="white" />
              <circle cx="11" cy="4" r="1.5" fill="white" />
            </svg>
          </div>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, color: "#f0f2f5",
            letterSpacing: "-0.01em" }}>Aperture</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Socket status pill */}
          <SocketPill status={socketStatus} />

          <button
            onClick={() => { setUploadError(null); setShowUpload(true); }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium"
            style={{ background: "#e8673c", color: "#fff", cursor: "pointer" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#d4552a")}
            onMouseLeave={e => (e.currentTarget.style.background = "#e8673c")}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Upload
          </button>

          <div className="flex items-center gap-2 pl-3" style={{ borderLeft: "1px solid #2a2f3a" }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: "#e8673c", color: "#fff" }}>
              {currentUser.avatar}
            </div>
            <button onClick={onLogout} className="text-sm"
              style={{ color: "#555d6e", cursor: "pointer" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#e85c5c")}
              onMouseLeave={e => (e.currentTarget.style.color = "#555d6e")}>
              Sign out
            </button>
          </div>
        </div>
      </nav>

      {/* ── Page header ── */}
      <div className="px-5 pt-8 pb-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.875rem",
              color: "#f0f2f5", lineHeight: 1.15 }}>
              Image Gallery
            </h1>
            <p style={{ color: "#8b91a0", marginTop: 4, fontSize: "0.875rem" }}>
              {fetchState.status === "success"
                ? `${images.length} image${images.length !== 1 ? "s" : ""}`
                : "Loading…"}{" "}
              · Socket.IO{" "}
              <span style={{ color: socketStatus === "connected" ? "#34c97a" : "#8b91a0" }}>
                {socketStatus}
              </span>
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="13" height="13"
                viewBox="0 0 24 24" fill="none" stroke="#555d6e" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input type="text" value={search} onChange={e => handleSearch(e.target.value)}
                placeholder="Search…"
                className="pl-9 pr-4 py-2 rounded-lg text-sm"
                style={{ background: "#161920", border: "1px solid #2a2f3a", color: "#f0f2f5", width: 200 }}
                onFocus={e => (e.target.style.borderColor = "#e8673c")}
                onBlur={e => (e.target.style.borderColor = "#2a2f3a")} />
            </div>

            {/* Source filter tabs */}
            <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid #2a2f3a" }}>
              {(["all", "web", "mobile"] as const).map(src => (
                <button key={src} onClick={() => handleFilter(src)}
                  className="px-3 py-2 text-xs font-medium capitalize transition-colors"
                  style={{
                    background: filterSource === src ? "#e8673c" : "#161920",
                    color: filterSource === src ? "#fff" : "#8b91a0",
                    cursor: "pointer",
                  }}>
                  {src === "mobile" ? "📱 " : src === "web" ? "🌐 " : ""}{src}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="px-5 pb-12">
        {/* Loading */}
        {fetchState.status === "loading" && <LoadingGrid />}

        {/* Error */}
        {fetchState.status === "error" && (
          <ErrorState message={fetchState.message} onRetry={reload} />
        )}

        {/* Empty */}
        {fetchState.status === "success" && filtered.length === 0 && (
          <EmptyState hasFilters={!!(search || filterSource !== "all")}
            onUpload={() => setShowUpload(true)}
            onClear={() => { setSearch(""); setFilterSource("all"); }} />
        )}

        {/* Grid */}
        {fetchState.status === "success" && filtered.length > 0 && (
          <>
            <div className="grid gap-4"
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))" }}>
              {paged.map(img => (
                <ImageCard
                  key={img.id}
                  image={img}
                  currentUser={currentUser}
                  onDelete={handleDelete}
                  isNew={newIds.has(img.id)}
                  isDeleting={deletingIds.has(img.id)}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <PageBtn disabled={pg <= 1} onClick={() => setPage(p => p - 1)}>← Prev</PageBtn>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                  <button key={n} onClick={() => setPage(n)}
                    className="w-9 h-9 rounded-lg text-sm font-medium"
                    style={{
                      background: n === pg ? "#e8673c" : "#161920",
                      color: n === pg ? "#fff" : "#8b91a0",
                      border: `1px solid ${n === pg ? "#e8673c" : "#2a2f3a"}`,
                      cursor: "pointer",
                    }}>
                    {n}
                  </button>
                ))}
                <PageBtn disabled={pg >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</PageBtn>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Upload modal ── */}
      {showUpload && (
        <UploadModal
          uploading={uploading}
          error={uploadError}
          onUpload={handleUpload}
          onClose={() => setShowUpload(false)}
        />
      )}

      {/* ── Toasts ── */}
      <div className="fixed bottom-6 right-5 z-50 flex flex-col gap-2 items-end">
        {toasts.map(t => (
          <div key={t.id}
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium"
            style={{
              background: "#1e2229",
              border: "1px solid #2a2f3a",
              color: "#f0f2f5",
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
              animation: "slideLeft 0.3s ease",
            }}>
            <span className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: t.type === "success" ? "#34c97a" : t.type === "error" ? "#e85c5c" : "#8b91a0" }} />
            {t.msg}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes slideLeft {
          from { opacity: 0; transform: translateX(12px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function SocketPill({ status }: { status: SocketStatus }) {
  const color = {
    connected: "#34c97a",
    connecting: "#e8a83c",
    disconnected: "#555d6e",
    error: "#e85c5c",
  }[status];

  return (
    <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
      style={{ background: "#161920", border: "1px solid #2a2f3a", color: "#8b91a0" }}>
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ background: color, boxShadow: status === "connected" ? `0 0 5px ${color}` : "none",
          animation: status === "connecting" ? "pulse 1.2s ease infinite" : "none" }} />
      <span style={{ fontFamily: "'DM Mono', monospace" }}>
        Socket.IO · {status}
      </span>
      <style>{`@keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.35 } }`}</style>
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))" }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl overflow-hidden" style={{ background: "#161920", border: "1px solid #2a2f3a" }}>
          <div style={{ paddingBottom: "62.5%", background: "#1e2229", position: "relative" }}>
            <div className="absolute inset-0" style={{ animation: "shimmer 1.4s ease infinite", background:
              "linear-gradient(90deg, #1e2229 0%, #2a2f3a 50%, #1e2229 100%)", backgroundSize: "200% 100%" }} />
          </div>
          <div className="p-4 space-y-2">
            <div className="h-4 rounded" style={{ background: "#2a2f3a", width: "60%" }} />
            <div className="h-3 rounded" style={{ background: "#1e2229", width: "85%" }} />
            <div className="h-3 rounded" style={{ background: "#1e2229", width: "70%" }} />
          </div>
        </div>
      ))}
      <style>{`@keyframes shimmer { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }`}</style>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
        style={{ background: "rgba(232,92,92,0.12)" }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e85c5c"
          strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.25rem", color: "#f0f2f5", marginBottom: 8 }}>
        Failed to load images
      </h3>
      <p style={{ color: "#555d6e", fontSize: "0.875rem", maxWidth: 280, lineHeight: 1.6, marginBottom: 20 }}>
        {message}
      </p>
      <button onClick={onRetry}
        className="px-5 py-2.5 rounded-lg text-sm font-medium"
        style={{ background: "#e8673c", color: "#fff", cursor: "pointer" }}>
        Retry
      </button>
    </div>
  );
}

function EmptyState({ hasFilters, onUpload, onClear }: {
  hasFilters: boolean; onUpload: () => void; onClear: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
        style={{ background: "#1e2229" }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#555d6e"
          strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </div>
      <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.25rem", color: "#f0f2f5", marginBottom: 8 }}>
        {hasFilters ? "No results" : "Gallery is empty"}
      </h3>
      <p style={{ color: "#555d6e", fontSize: "0.875rem", maxWidth: 260, lineHeight: 1.6, marginBottom: 20 }}>
        {hasFilters
          ? "Try adjusting your search or source filter."
          : "Upload the first image to get started."}
      </p>
      {hasFilters ? (
        <button onClick={onClear} className="px-5 py-2.5 rounded-lg text-sm font-medium"
          style={{ background: "#1e2229", border: "1px solid #2a2f3a", color: "#8b91a0", cursor: "pointer" }}>
          Clear filters
        </button>
      ) : (
        <button onClick={onUpload} className="px-5 py-2.5 rounded-lg text-sm font-medium"
          style={{ background: "#e8673c", color: "#fff", cursor: "pointer" }}>
          Upload image
        </button>
      )}
    </div>
  );
}

function PageBtn({ disabled, onClick, children }: {
  disabled: boolean; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button disabled={disabled} onClick={onClick}
      className="px-4 h-9 rounded-lg text-sm"
      style={{ background: "#161920", border: "1px solid #2a2f3a",
        color: disabled ? "#555d6e" : "#8b91a0", cursor: disabled ? "not-allowed" : "pointer" }}>
      {children}
    </button>
  );
}
