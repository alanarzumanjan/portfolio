import { useEffect, useRef, useState } from "react";
import { useAdmin } from "../../context/AdminContext.jsx";
import { uploadError } from "./uploadError.js";

const MAX_SIZE = 5 * 1024 * 1024;

function Avatar({ className = "", size }) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const { isAdmin, authFetch } = useAdmin();
    const inputRef = useRef(null);

    const [info, setInfo] = useState(null);
    const [loaded, setLoaded] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchInfo = async () => {
            try {
                const res = await fetch(`${backendUrl}/avatar/info`);
                if (res.ok) {
                    const result = await res.json();
                    setInfo(result.data);
                }
            } catch (err) {
                console.error("Error loading avatar:", err);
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
            setError("File is too large. Max 5 MB.");
            return;
        }

        const data = new FormData();
        data.append("file", file);

        setUploading(true);
        setError("");
        try {
            const res = await authFetch(`${backendUrl}/avatar`, { method: "POST", body: data });
            if (!res.ok) throw await uploadError(res, "Failed to upload photo.");

            const result = await res.json();
            setInfo(result.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    const shape = `rounded-full shadow-theme ${className}`;

    return (
        <div className="flex flex-col items-center gap-3">
            {info
                ? (
                    <img
                        className={`object-cover ${shape}`}
                        src={`${backendUrl}/avatar?v=${Date.parse(info.updatedAt)}`}
                        width={size}
                        height={size}
                        alt="Alan Arzumanjan"
                    />
                )
                : (
                    <div className={`flex items-center justify-center border border-line bg-surface font-mono text-4xl font-bold text-hover ${shape} ${loaded ? "" : "animate-pulse"}`}>
                        {loaded && "AA"}
                    </div>
                )}
            {isAdmin && (
                <>
                    <button type="button" className="btn px-3 py-1.5 text-sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
                        {uploading ? "Uploading..." : "Change photo"}
                    </button>
                    <input ref={inputRef} className="hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} />
                    {error && <p className="error-text text-sm">{error}</p>}
                </>
            )}
        </div>
    );
}

export default Avatar;
