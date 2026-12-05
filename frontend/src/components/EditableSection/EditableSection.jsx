import { useState } from "react";
import { useAdmin } from "../../context/AdminContext.jsx";
import { PencilIcon } from "../ui/Icons.jsx";

const MAX_LENGTH = 20000;

export const MARKDOWN_COMPONENTS = {
    h3: ({ children }) => <h3 className="mb-2 mt-6 text-lg font-semibold first:mt-0">{children}</h3>,
    p: ({ children }) => <p className="mt-4 leading-relaxed text-muted first:mt-0 [h3+&]:mt-0">{children}</p>,
    ul: ({ children }) => <ul className="mt-4 space-y-2 first:mt-0 [h3+&]:mt-0">{children}</ul>,
    ol: ({ children }) => <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted first:mt-0 [h3+&]:mt-0">{children}</ol>,
    li: ({ children }) => (
        <li className="flex gap-2 leading-relaxed text-muted">
            <span className="text-hover">•</span>
            <span>{children}</span>
        </li>
    ),
    strong: ({ children }) => <strong className="text-hover">{children}</strong>,
    a: ({ href, children }) => <a className="text-link underline hover:text-hover" href={href} target="_blank" rel="noreferrer">{children}</a>,
    code: ({ children }) => <code className="rounded bg-btn px-1 py-0.5 text-sm">{children}</code>,
};

function EditableSection({ sectionKey, title, content, onSaved, children, className = "", heading = true }) {
    const { isAdmin, authFetch } = useAdmin();
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");
    const [preview, setPreview] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const startEdit = () => {
        setDraft(content);
        setPreview(false);
        setError("");
        setEditing(true);
    };

    const handleSave = async () => {
        if (!draft.trim()) {
            setError("Section can't be empty.");
            return;
        }

        setError("");
        setSaving(true);

        try {
            const res = await authFetch(`${backendUrl}/sections/${sectionKey}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: draft }),
            });
            if (!res.ok) throw new Error("Failed to save section.");

            const result = await res.json();
            onSaved(sectionKey, result.data.content);
            setEditing(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const editButton = isAdmin && !editing && (
        <button
            type="button"
            className={`rounded-lg p-1.5 text-muted transition-colors hover:bg-btn hover:text-hover ${heading ? "" : "absolute right-0 top-0"}`}
            onClick={startEdit}
            title={`Edit ${title}`}
            aria-label={`Edit ${title}`}
        >
            <PencilIcon className="h-5 w-5" />
        </button>
    );

    return (
        <section className={`${className} ${heading ? "" : "relative"} ${!heading && isAdmin && !editing ? "pr-10" : ""}`}>
            {heading
                ? (
                    <h2 className="section-title flex items-center justify-between gap-3">
                        <span>{title}</span>
                        {editButton}
                    </h2>
                )
                : editButton}

            {!editing && children(content)}

            {editing && (
                <div className="space-y-3 text-left">
                    <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="text-muted">Markdown: ## or ### heading, - list, **bold**, [link](url)</span>
                        <button type="button" className="btn px-3 py-1" onClick={() => setPreview(!preview)}>
                            {preview ? "Edit" : "Preview"}
                        </button>
                    </div>

                    {preview
                        ? <div className="card min-h-[16rem] p-4">{children(draft)}</div>
                        : (
                            <textarea
                                className="field min-h-[16rem] resize-y text-sm leading-relaxed"
                                value={draft}
                                maxLength={MAX_LENGTH}
                                onChange={e => setDraft(e.target.value)}
                                autoFocus
                            />
                        )}

                    {error && <p className="error-text">{error}</p>}

                    <div className="flex justify-end gap-2">
                        <button type="button" className="btn" onClick={() => setEditing(false)} disabled={saving}>Cancel</button>
                        <button type="button" className="btn btn-active" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
                    </div>
                </div>
            )}
        </section>
    );
}

export default EditableSection;
