import { useEffect, useRef, useState } from "react";
import { useAdmin } from "../../context/AdminContext.jsx";

const MAX_SIZE = 5 * 1024 * 1024;

function CvButton() {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const { isAdmin, authFetch } = useAdmin();
    const inputRef = useRef(null);

    const [info, setInfo] = useState(null);
    const [loaded, setLoaded] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState({ text: "", ok: true });

    useEffect(() => {
        const fetchInfo = async () => {
            try {
                const res = await fetch(`${backendUrl}/cv/info`);
                if (res.ok) {
                    const result = await res.json();
                    setInfo(result.data);
                }
            } catch (err) {
                console.error("Error loading CV info:", err);
            } finally {
                setLoaded(true);
            }
        };

        fetchInfo();
    }, [backendUrl]);

    const handleFile = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        if (file.size > MAX_SIZE) {
            setStatus({ text: "File is too large. Max 5 MB.", ok: false });
            return;
        }

        const data = new FormData();
        data.append("file", file);

        setUploading(true);
        setStatus({ text: "", ok: true });
        try {
            const res = await authFetch(`${backendUrl}/cv`, { method: "POST", body: data });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text && text.length < 200 ? text.replace(/^"|"$/g, "") : "Failed to upload CV.");
            }

            const result = await res.json();
            setInfo(result.data);
            setStatus({ text: "CV is updated ✅", ok: true });
        } catch (err) {
            setStatus({ text: err.message, ok: false });
        } finally {
            setUploading(false);
        }
    };

    if (!loaded || (!info && !isAdmin)) return null;

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
                {info && (
                    <a className="btn px-5 py-2.5 text-base" href={`${backendUrl}/cv`} download={info.fileName}>
                        Download CV (PDF)
                    </a>
                )}
                {isAdmin && (
                    <>
                        <button type="button" className="btn px-4 py-2.5" onClick={() => inputRef.current?.click()} disabled={uploading}>
                            {uploading ? "Uploading..." : info ? "Upload new CV" : "Upload CV"}
                        </button>
                        <input ref={inputRef} className="hidden" type="file" accept=".pdf,application/pdf" onChange={handleFile} />
                    </>
                )}
            </div>
            {isAdmin && info && (
                <p className="text-sm text-muted">
                    {info.fileName} · {Math.round(info.size / 1024)} KB · updated {new Date(info.updatedAt).toLocaleDateString()}
                </p>
            )}
            {status.text && <p className={status.ok ? "text-sm" : "error-text"}>{status.text}</p>}
        </div>
    );
}

export default CvButton;
