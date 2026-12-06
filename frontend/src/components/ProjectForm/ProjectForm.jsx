import { useEffect, useState } from "react";
import { useAdmin } from "../../context/AdminContext.jsx";
import Modal from "../ui/Modal.jsx";
import { imageSrc } from "../ui/ProjectImage.jsx";

export const CATEGORIES = ["Web Applications", "Console Apps", "Algorithms"];

const FIELDS = ["title", "description", "languages", "category", "technologies", "githubUrl", "liveUrl", "imageUrl", "caseStudy", "sortOrder"];

const CASE_STUDY_TEMPLATE = "### Problem\nWhat task did the project solve?\n\n### Solution\nStack and architecture, why this way.\n\n### Challenges\nWhat was hard and how you fixed it.\n\n### What I learned\n- ...";

function toForm(project) {
    const form = {};
    FIELDS.forEach(f => { form[f] = project?.[f] ?? ""; });
    if (!form.category) form.category = CATEGORIES[0];
    return form;
}

function ProjectForm({ project, onClose, onSaved, onDeleted }) {
    const { authFetch } = useAdmin();
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const isEdit = Boolean(project);

    const [form, setForm] = useState(() => toForm(project));
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!imageFile) {
            setPreview(form.imageUrl ? imageSrc(form.imageUrl) : "");
            return;
        }
        const url = URL.createObjectURL(imageFile);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [imageFile, form.imageUrl, backendUrl]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleFile = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            setError("Image is too large. Max 5 MB.");
            e.target.value = "";
            return;
        }
        setError("");
        setImageFile(file);
    };

    const readError = async (res, fallback) => {
        const text = await res.text();
        return text && text.length < 200 ? text.replace(/^"|"$/g, "") : fallback;
    };

    const uploadImage = async () => {
        const data = new FormData();
        data.append("file", imageFile);

        const res = await authFetch(`${backendUrl}/projects/image`, { method: "POST", body: data });
        if (!res.ok) throw new Error(await readError(res, "Failed to upload image."));

        const result = await res.json();
        return result.data.imageUrl;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) {
            setError("Title is required.");
            return;
        }

        setError("");
        setSaving(true);

        try {
            const imageUrl = imageFile ? await uploadImage() : form.imageUrl;
            const sortOrder = form.sortOrder === "" ? null : Number(form.sortOrder);
            const body = JSON.stringify({ ...form, imageUrl, sortOrder });

            const res = await authFetch(
                isEdit ? `${backendUrl}/projects/${project.id}` : `${backendUrl}/projects`,
                {
                    method: isEdit ? "PATCH" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body,
                }
            );
            if (!res.ok) throw new Error(await readError(res, "Failed to save project."));

            const result = await res.json();
            onSaved(result.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Delete project "${project.title}"? Reviews will be deleted too.`)) return;

        setError("");
        setSaving(true);

        try {
            const res = await authFetch(`${backendUrl}/projects/${project.id}`, { method: "DELETE" });
            if (!res.ok) throw new Error(await readError(res, "Failed to delete project."));
            onDeleted(project.id);
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    };

    return (
        <Modal title={isEdit ? "Edit project" : "New project"} onClose={onClose} size="max-w-2xl">
            <form className="space-y-4" onSubmit={handleSubmit}>
                <div>
                    <label className="label" htmlFor="title">Title *</label>
                    <input className="field" id="title" name="title" value={form.title} onChange={handleChange} required />
                </div>

                <div>
                    <label className="label" htmlFor="description">Description</label>
                    <textarea className="field resize-y" id="description" name="description" rows={4} value={form.description} onChange={handleChange} />
                </div>

                <div>
                    <div className="mb-1 flex items-center justify-between gap-2">
                        <label className="label mb-0" htmlFor="caseStudy">Case study (Markdown)</label>
                        {!form.caseStudy && (
                            <button type="button" className="btn px-2 py-0.5 text-xs" onClick={() => setForm({ ...form, caseStudy: CASE_STUDY_TEMPLATE })}>
                                Use template
                            </button>
                        )}
                    </div>
                    <textarea className="field min-h-[10rem] resize-y text-sm" id="caseStudy" name="caseStudy" value={form.caseStudy} onChange={handleChange}
                        placeholder="### Problem, ### Solution, ### Challenges, ### What I learned" />
                </div>

                <div className="grid gap-4 sm:grid-cols-[1fr_1fr_6rem]">
                    <div>
                        <label className="label" htmlFor="category">Category</label>
                        <select className="field cursor-pointer" id="category" name="category" value={form.category} onChange={handleChange}>
                            {[...new Set([...CATEGORIES, form.category])].map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="label" htmlFor="languages">Languages</label>
                        <input className="field" id="languages" name="languages" placeholder="C#, JavaScript" value={form.languages} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="label" htmlFor="sortOrder">Order</label>
                        <input className="field" id="sortOrder" name="sortOrder" type="number" min={0} max={10000} placeholder="auto" value={form.sortOrder} onChange={handleChange} />
                    </div>
                </div>

                <div>
                    <label className="label" htmlFor="technologies">Technologies</label>
                    <input className="field" id="technologies" name="technologies" placeholder="ASP.NET Core, React, PostgreSQL" value={form.technologies} onChange={handleChange} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="label" htmlFor="githubUrl">GitHub URL</label>
                        <input className="field" id="githubUrl" name="githubUrl" type="url" placeholder="https://github.com/user/repo" value={form.githubUrl} onChange={handleChange} />
                    </div>
                    <div>
                        <label className="label" htmlFor="liveUrl">Live URL</label>
                        <input className="field" id="liveUrl" name="liveUrl" type="url" placeholder="https://..." value={form.liveUrl} onChange={handleChange} />
                    </div>
                </div>

                <div>
                    <label className="label" htmlFor="image">Image</label>
                    {preview && <img className="mb-2 aspect-video w-full rounded-lg border border-line object-cover" src={preview} alt="Preview" />}
                    <input
                        className="field cursor-pointer p-1.5 text-sm file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-btn file:px-3 file:py-1.5 file:text-link"
                        id="image"
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp"
                        onChange={handleFile}
                    />
                </div>

                {error && <p className="error-text">{error}</p>}

                <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
                    {isEdit && (
                        <button type="button" className="btn text-red-500" onClick={handleDelete} disabled={saving}>
                            Delete
                        </button>
                    )}
                    <div className="ml-auto flex gap-2">
                        <button type="button" className="btn" onClick={onClose} disabled={saving}>Cancel</button>
                        <button type="submit" className="btn btn-active" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}

export default ProjectForm;
