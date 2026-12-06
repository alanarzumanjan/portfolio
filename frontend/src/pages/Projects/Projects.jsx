import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../../context/AdminContext.jsx";
import ProjectForm, { CATEGORIES } from "../../components/ProjectForm/ProjectForm.jsx";
import ProjectImage from "../../components/ui/ProjectImage.jsx";

function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState("All");
    const [editing, setEditing] = useState(null);
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const { isAdmin } = useAdmin();

    const filtered = category === "All"
        ? projects
        : projects.filter(p => p.category === category);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await fetch(`${backendUrl}/projects`);
                const result = await response.json();
                setProjects(result?.data ?? []);
            }
            catch (err) {
                console.error("Error loading projects:", err);
            }
            finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, [backendUrl]);

    const handleSaved = (saved) => {
        setProjects(prev => (prev.some(p => p.id === saved.id)
            ? prev.map(p => p.id === saved.id ? saved : p)
            : [...prev, saved])
            .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title)));
        setEditing(null);
    };

    const handleDeleted = (id) => {
        setProjects(prev => prev.filter(p => p.id !== id));
        setEditing(null);
    };

    return (
        <div className="container-page">
            <div className="mb-8 flex flex-col items-center gap-5">
                <h1 className="text-3xl font-bold sm:text-4xl">Projects</h1>

                {isAdmin && (
                    <button className="btn rounded-full px-5" onClick={() => setEditing("new")}>
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-hover text-sm leading-none text-white">+</span>
                        Add project
                    </button>
                )}

                <div className="flex flex-wrap justify-center gap-2">
                    {["All", ...CATEGORIES].map(c => (
                        <button
                            key={c}
                            onClick={() => setCategory(c)}
                            className={`btn rounded-full px-4 py-1.5 ${category === c ? "btn-active" : ""}`}>
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <p className="text-center">Loading... Wait a bit and reload page</p>
            ) : filtered.length === 0 ? (
                <p className="text-center">No projects in this category yet.</p>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((project, index) => (
                        <article
                            key={project.id}
                            className="card group flex flex-col overflow-hidden transition-transform duration-300 hover:-translate-y-1 animate-fade-up"
                            style={{ animationDelay: `${Math.min(index, 8) * 0.07}s` }}
                        >
                            <Link to={`/projects/${project.id}`} className="block overflow-hidden">
                                <ProjectImage
                                    src={project.imageUrl}
                                    alt={project.title}
                                    className="aspect-video w-full transition-transform duration-500 group-hover:scale-105"
                                />
                            </Link>

                            <div className="flex flex-1 flex-col gap-3 p-5">
                                <h2 className="text-lg font-semibold leading-snug">{project.title}</h2>
                                <p className="line-clamp-3 text-sm leading-relaxed" title={project.description}>
                                    {project.description}
                                </p>
                                {project.languages && (
                                    <p className="text-sm font-semibold">{project.languages}</p>
                                )}

                                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                                    {isAdmin && (
                                        <button className="btn px-3 py-1.5" onClick={() => setEditing(project)}>Edit</button>
                                    )}
                                    {project.liveUrl && (
                                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn px-3 py-1.5">Live</a>
                                    )}
                                    {project.githubUrl && (
                                        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn px-3 py-1.5">Repo</a>
                                    )}
                                    <Link to={`/projects/${project.id}`} className="btn px-3 py-1.5">Read more</Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {isAdmin && editing && (
                <ProjectForm
                    project={editing === "new" ? null : editing}
                    onClose={() => setEditing(null)}
                    onSaved={handleSaved}
                    onDeleted={handleDeleted}
                />
            )}
        </div>
    );
}

export default Projects;
