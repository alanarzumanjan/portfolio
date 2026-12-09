import { useCallback, useEffect, useRef, useState } from "react";
import { useAdmin } from "../../context/AdminContext.jsx";
import { imageSrc } from "../ui/ProjectImage.jsx";
import { uploadError } from "../ui/uploadError.js";

const MAX_SIZE = 5 * 1024 * 1024;

export function useGallery(projectId) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const { isAdmin, authFetch } = useAdmin();
    const [items, setItems] = useState([]);
    const [error, setError] = useState("");

    const base = `${backendUrl}/projects/${projectId}/gallery`;

    const load = useCallback(async () => {
        if (!projectId) return;
        try {
            const res = await fetch(base);
            if (res.ok) {
                const result = await res.json();
                setItems(result.data ?? []);
            }
        } catch (err) {
            console.error("Error loading gallery:", err);
        }
    }, [base, projectId]);

    useEffect(() => {
        load();
    }, [load]);

    const run = async (action) => {
        setError("");
        try {
            await action();
            await load();
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        }
    };

    const patch = async (id, body) => {
        const res = await authFetch(`${base}/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        if (!res.ok) throw await uploadError(res, "Failed to update image.");
    };

    const upload = (file, caption, isArchitecture) => run(async () => {
        if (file.size > MAX_SIZE) throw new Error("File is too large. Max 5 MB.");

        const data = new FormData();
        data.append("file", file);
        data.append("caption", caption);
        data.append("isArchitecture", String(isArchitecture));

        const res = await authFetch(base, { method: "POST", body: data });
        if (!res.ok) throw await uploadError(res, "Failed to upload image.");
    });

    const update = (id, body) => run(() => patch(id, body));

    const remove = (id) => {
        if (!window.confirm("Delete this image?")) return;
        run(async () => {
            const res = await authFetch(`${base}/${id}`, { method: "DELETE" });
            if (!res.ok) throw await uploadError(res, "Failed to delete image.");
        });
    };

    const move = (id, step) => run(async () => {
        const order = items.filter(i => !i.isArchitecture);
        const from = order.findIndex(i => i.id === id);
        const to = from + step;
        if (from < 0 || to < 0 || to >= order.length) return;

        [order[from], order[to]] = [order[to], order[from]];
        await Promise.all(order
            .map((item, index) => ({ item, sortOrder: index + 1 }))
            .filter(({ item, sortOrder }) => item.sortOrder !== sortOrder)
            .map(({ item, sortOrder }) => patch(item.id, { sortOrder })));
    });

    return {
        isAdmin,
        error,
        architecture: items.find(i => i.isArchitecture) ?? null,
        images: items.filter(i => !i.isArchitecture),
        upload,
        update,
        remove,
        move,
    };
}

function AdminControls({ item, gallery, first, last }) {
    const [caption, setCaption] = useState(item.caption);

    const saveCaption = () => {
        if (caption.trim() !== item.caption) gallery.update(item.id, { caption: caption.trim() });
    };

    return (
        <div className="space-y-2 border-t border-dashed border-line px-4 py-3">
            <input
                className="field py-1.5 text-sm"
                value={caption}
                maxLength={200}
                placeholder="Caption"
                onChange={e => setCaption(e.target.value)}
                onBlur={saveCaption}
                onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()}
            />
            <div className="flex flex-wrap gap-2">
                {!item.isArchitecture && (
                    <>
                        <button type="button" className="btn px-2.5 py-1 text-sm" disabled={first} onClick={() => gallery.move(item.id, -1)} aria-label="Move left">←</button>
                        <button type="button" className="btn px-2.5 py-1 text-sm" disabled={last} onClick={() => gallery.move(item.id, 1)} aria-label="Move right">→</button>
                    </>
                )}
                <button type="button" className="btn px-2.5 py-1 text-sm" onClick={() => gallery.update(item.id, { isArchitecture: !item.isArchitecture })}>
                    {item.isArchitecture ? "Move to gallery" : "Use as diagram"}
                </button>
                <button type="button" className="btn px-2.5 py-1 text-sm text-red-500" onClick={() => gallery.remove(item.id)}>Delete</button>
            </div>
        </div>
    );
}

function Figure({ item, gallery, first = true, last = true, light = false, className = "" }) {
    const src = imageSrc(item.imageUrl);

    return (
        <figure className={`card overflow-hidden ${className}`}>
            <a href={src} target="_blank" rel="noopener noreferrer" className={`block ${light ? "bg-white" : "bg-[#0d1117]"}`}>
                <img src={src} alt={item.caption || "Project screenshot"} loading="lazy" className={light ? "w-full" : "aspect-video w-full object-contain"} />
            </a>
            {item.caption && !gallery.isAdmin && (
                <figcaption className="border-t border-line px-4 py-2.5 text-sm text-muted">{item.caption}</figcaption>
            )}
            {gallery.isAdmin && <AdminControls key={item.caption} item={item} gallery={gallery} first={first} last={last} />}
        </figure>
    );
}

export function ArchitectureFigure({ gallery, title }) {
    if (!gallery.architecture) return null;
    return <Figure item={{ ...gallery.architecture, caption: gallery.architecture.caption || `${title} architecture` }} gallery={gallery} light />;
}

function UploadForm({ gallery }) {
    const inputRef = useRef(null);
    const [file, setFile] = useState(null);
    const [caption, setCaption] = useState("");
    const [isArchitecture, setIsArchitecture] = useState(false);
    const [uploading, setUploading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        if (!file) return;

        setUploading(true);
        const ok = await gallery.upload(file, caption.trim(), isArchitecture);
        setUploading(false);
        if (!ok) return;

        setFile(null);
        setCaption("");
        setIsArchitecture(false);
        if (inputRef.current) inputRef.current.value = "";
    };

    return (
        <form onSubmit={submit} className="space-y-3 rounded-2xl border border-dashed border-line p-4">
            <p className="font-mono text-sm text-anchor-hover">Admin · add image</p>
            <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={e => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-muted"
            />
            <input
                className="field py-1.5 text-sm"
                value={caption}
                maxLength={200}
                placeholder="Caption (optional)"
                onChange={e => setCaption(e.target.value)}
            />
            <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={isArchitecture} onChange={e => setIsArchitecture(e.target.checked)} />
                Architecture diagram
            </label>
            <button type="submit" className="btn px-4 py-2" disabled={!file || uploading}>
                {uploading ? "Uploading..." : "Upload"}
            </button>
            {gallery.error && <p className="error-text text-sm">{gallery.error}</p>}
        </form>
    );
}

function ProjectGallery({ gallery }) {
    const { images } = gallery;
    if (images.length === 0 && !gallery.isAdmin) return null;

    return (
        <div className="space-y-4">
            {images.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2">
                    {images.map((item, i) => (
                        <Figure key={item.id} item={item} gallery={gallery} first={i === 0} last={i === images.length - 1} className="lift" />
                    ))}
                </div>
            )}
            {gallery.isAdmin && <UploadForm gallery={gallery} />}
        </div>
    );
}

export default ProjectGallery;
