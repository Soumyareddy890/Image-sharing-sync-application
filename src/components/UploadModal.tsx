import { useState, useRef, useCallback } from "react";

interface Props {
  uploading: boolean;
  error: string | null;
  onUpload: (file: File, title: string, description: string) => Promise<boolean>;
  onClose: () => void;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const ALLOWED_EXT = ".jpg, .jpeg, .png, .webp, .gif";
const MAX_MB = 10;

function validateFile(f: File): string | null {
  if (!ALLOWED_TYPES.includes(f.type))
    return `Unsupported type "${f.type}". Allowed: JPG, PNG, WebP, GIF.`;
  if (f.size > MAX_MB * 1024 * 1024)
    return `File too large (${(f.size / 1024 / 1024).toFixed(1)} MB). Max is ${MAX_MB} MB.`;
  return null;
}

export default function UploadModal({ uploading, error, onUpload, onClose }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [validationError, setValidationError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const displayError = validationError || error || "";

  function acceptFile(f: File) {
    const err = validateFile(f);
    if (err) { setValidationError(err); return; }
    setValidationError("");
    setFile(f);
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target!.result as string);
    reader.readAsDataURL(f);
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f) acceptFile(f);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) { setValidationError("Select an image first."); return; }
    if (!title.trim()) { setValidationError("Title is required."); return; }
    setValidationError("");

    // Fake upload progress bar
    setProgress(0);
    progressRef.current = setInterval(() => {
      setProgress(p => (p >= 85 ? 85 : p + Math.random() * 15));
    }, 200);

    const ok = await onUpload(file, title.trim(), description.trim());

    if (progressRef.current) clearInterval(progressRef.current);
    if (ok) {
      setProgress(100);
      setTimeout(onClose, 350);
    } else {
      setProgress(0);
    }
  }

  function fmt(bytes: number) {
    return bytes < 1048576
      ? `${(bytes / 1024).toFixed(0)} KB`
      : `${(bytes / 1048576).toFixed(1)} MB`;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: "rgba(0,0,0,0.78)", backdropFilter: "blur(5px)" }}
      onClick={e => { if (!uploading && e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl overflow-hidden"
        style={{ background: "#161920", border: "1px solid #2a2f3a" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: "1px solid #2a2f3a" }}>
          <div>
            <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.375rem", color: "#f0f2f5" }}>
              Upload Image
            </h2>
            <p style={{ color: "#555d6e", fontSize: "0.75rem", marginTop: 2 }}>
              POST /api/images · multipart/form-data
            </p>
          </div>
          {!uploading && (
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "#1e2229", color: "#8b91a0", cursor: "pointer" }}
            >✕</button>
          )}
        </div>

        {/* Progress bar */}
        {uploading && (
          <div style={{ height: 3, background: "#1e2229" }}>
            <div
              style={{
                height: "100%",
                width: `${progress}%`,
                background: "#e8673c",
                transition: "width 0.2s ease",
              }}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Drop zone / preview */}
          {!preview ? (
            <div
              onDrop={onDrop}
              onDragOver={e => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onClick={() => fileRef.current?.click()}
              className="rounded-xl flex flex-col items-center justify-center gap-3 cursor-pointer transition-all"
              style={{
                border: `2px dashed ${dragActive ? "#e8673c" : "#2a2f3a"}`,
                background: dragActive ? "rgba(232,103,60,0.07)" : "#1e2229",
                padding: "2.5rem 1.5rem",
              }}
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(232,103,60,0.12)" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                  stroke="#e8673c" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <div className="text-center">
                <p style={{ color: "#f0f2f5", fontWeight: 500 }}>
                  Drop image or <span style={{ color: "#e8673c" }}>browse</span>
                </p>
                <p style={{ color: "#555d6e", fontSize: "0.8125rem", marginTop: 3 }}>
                  {ALLOWED_EXT} · max {MAX_MB} MB
                </p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept={ALLOWED_TYPES.join(",")}
                onChange={e => { const f = e.target.files?.[0]; if (f) acceptFile(f); }}
                className="hidden"
              />
            </div>
          ) : (
            <div className="rounded-xl overflow-hidden relative" style={{ background: "#0d0f14" }}>
              <img src={preview} alt="Preview" className="w-full object-cover" style={{ maxHeight: 200 }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 py-3">
                <div>
                  <p style={{ color: "#f0f2f5", fontSize: "0.8125rem", fontWeight: 500 }}>{file?.name}</p>
                  <p style={{ color: "#8b91a0", fontSize: "0.75rem" }}>
                    {file ? fmt(file.size) : ""} · {file?.type}
                  </p>
                </div>
                {!uploading && (
                  <button type="button" onClick={() => { setFile(null); setPreview(null); }}
                    className="px-3 py-1 rounded text-xs"
                    style={{ background: "rgba(232,92,92,0.2)", color: "#e85c5c", cursor: "pointer" }}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Fields */}
          <InputField label="Title *" value={title} onChange={setTitle}
            placeholder="Mountain at Dawn" disabled={uploading} />
          <TextareaField label="Description" value={description} onChange={setDescription}
            placeholder="A short note about this image…" disabled={uploading} />

          {/* Validation / API error */}
          {displayError && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg text-sm"
              style={{ background: "rgba(232,92,92,0.1)", border: "1px solid rgba(232,92,92,0.25)", color: "#e85c5c" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {displayError}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} disabled={uploading}
              className="flex-1 py-3 rounded-xl text-sm font-medium"
              style={{ background: "#1e2229", color: "#8b91a0", border: "1px solid #2a2f3a",
                cursor: uploading ? "not-allowed" : "pointer", opacity: uploading ? 0.5 : 1 }}>
              Cancel
            </button>
            <button type="submit" disabled={uploading || !file}
              className="flex-1 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2"
              style={{ background: uploading || !file ? "#2a2f3a" : "#e8673c",
                color: uploading || !file ? "#555d6e" : "#fff",
                cursor: uploading || !file ? "not-allowed" : "pointer" }}>
              {uploading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/25 border-t-white"
                    style={{ animation: "spin 0.7s linear infinite" }} />
                  Uploading…
                </>
              ) : "Upload"}
            </button>
          </div>
        </form>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function InputField({ label, value, onChange, placeholder, disabled }: {
  label: string; value: string;
  onChange: (v: string) => void; placeholder: string; disabled?: boolean;
}) {
  return (
    <div>
      <label style={{ display: "block", color: "#8b91a0", fontSize: "0.8125rem", marginBottom: 6, fontWeight: 500 }}>
        {label}
      </label>
      <input type="text" value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} disabled={disabled}
        className="w-full px-4 py-3 rounded-lg text-sm"
        style={{ background: "#1e2229", border: "1px solid #2a2f3a", color: "#f0f2f5", opacity: disabled ? 0.6 : 1 }}
        onFocus={e => { if (!disabled) e.target.style.borderColor = "#e8673c"; }}
        onBlur={e => (e.target.style.borderColor = "#2a2f3a")} />
    </div>
  );
}

function TextareaField({ label, value, onChange, placeholder, disabled }: {
  label: string; value: string;
  onChange: (v: string) => void; placeholder: string; disabled?: boolean;
}) {
  return (
    <div>
      <label style={{ display: "block", color: "#8b91a0", fontSize: "0.8125rem", marginBottom: 6, fontWeight: 500 }}>
        {label}
      </label>
      <textarea value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} rows={3} disabled={disabled}
        className="w-full px-4 py-3 rounded-lg text-sm resize-none"
        style={{ background: "#1e2229", border: "1px solid #2a2f3a", color: "#f0f2f5", opacity: disabled ? 0.6 : 1 }}
        onFocus={e => { if (!disabled) e.target.style.borderColor = "#e8673c"; }}
        onBlur={e => (e.target.style.borderColor = "#2a2f3a")} />
    </div>
  );
}
