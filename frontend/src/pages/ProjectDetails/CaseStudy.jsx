import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProjectReviews from "../../components/project/ProjectReviews.jsx";
import ProjectGallery, { ArchitectureFigure, useGallery } from "../../components/project/ProjectGallery.jsx";
import Reveal from "../../components/ui/Reveal.jsx";
import { useAdmin } from "../../context/AdminContext.jsx";

const isTodo = (value) => Boolean(value && typeof value === "object" && "todo" in value);

function Todo({ hint }) {
    return (
        <p className="rounded-lg border border-dashed border-yellow-500/70 px-3 py-2 font-mono text-sm text-amber-500">
            TODO: {hint}
        </p>
    );
}

function useShowTodos() {
    const { isAdmin } = useAdmin();
    return isAdmin || import.meta.env.DEV;
}

function Section({ title, children }) {
    return (
        <Reveal className="space-y-3">
            <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
            {children}
        </Reveal>
    );
}

function TextBlock({ title, items }) {
    const showTodos = useShowTodos();
    const visible = items.filter(item => !isTodo(item) || showTodos);
    if (visible.length === 0) return null;

    return (
        <Section title={title}>
            {visible.map((item, i) => isTodo(item)
                ? <Todo key={i} hint={item.todo} />
                : <p key={i} className="leading-relaxed">{item}</p>)}
        </Section>
    );
}

function ListBlock({ title, items }) {
    const showTodos = useShowTodos();
    const visible = items.filter(item => !isTodo(item) || showTodos);
    if (visible.length === 0) return null;

    return (
        <Section title={title}>
            <ul className="space-y-2">
                {visible.map((item, i) => isTodo(item)
                    ? <li key={i}><Todo hint={item.todo} /></li>
                    : (
                        <li key={i} className="flex gap-2 leading-relaxed text-muted">
                            <span className="text-anchor-hover">•</span>
                            <span>{item}</span>
                        </li>
                    ))}
            </ul>
        </Section>
    );
}

function CaseStudy({ study }) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const showTodos = useShowTodos();
    const [project, setProject] = useState(null);

    useEffect(() => {
        document.title = `${study.title} — Alan Arzumanjan`;
        return () => { document.title = "Alan Arzumanjan — Software Developer"; };
    }, [study.title]);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const res = await fetch(`${backendUrl}/projects`);
                const result = await res.json();
                setProject((result?.data ?? []).find(p => p.title === study.title) ?? null);
            } catch (err) {
                console.error("Error loading project:", err);
            }
        };

        fetchProject();
    }, [backendUrl, study.title]);

    const gallery = useGallery(project?.id);
    const { architecture } = study;
    const repo = project?.githubUrl || study.repo;
    const live = project?.liveUrl;

    return (
        <article className="container-page max-w-4xl space-y-12">
            <Link to="/projects" className="btn px-3 py-1.5">← Back to projects</Link>

            <header className="space-y-4 animate-fade-up">
                <p className="font-mono text-sm uppercase tracking-wide text-anchor-hover">Case study</p>
                <h1 className="text-3xl font-bold sm:text-4xl">{study.title}</h1>
                <p className="text-lg leading-relaxed text-muted">{study.tagline}</p>
                <ul className="flex flex-wrap gap-2">
                    {study.tags.map(t => <li key={t} className="chip">{t}</li>)}
                </ul>
                <div className="flex flex-wrap gap-2 pt-2">
                    {repo && <a href={repo} target="_blank" rel="noopener noreferrer" className="btn btn-accent">Repo</a>}
                    {live && <a href={live} target="_blank" rel="noopener noreferrer" className="btn">Live</a>}
                </div>
            </header>

            <TextBlock title="Overview" items={study.overview} />
            <TextBlock title="Problem" items={study.problem} />
            <TextBlock title="My role" items={study.role} />

            <Section title="Architecture">
                {gallery.architecture
                    ? <ArchitectureFigure gallery={gallery} title={study.title} />
                    : showTodos && (
                        <div className="flex aspect-video items-center justify-center rounded-2xl border border-dashed border-line p-6 text-center">
                            <Todo hint={architecture.diagramTodo ?? "Upload an architecture diagram below and mark it as diagram."} />
                        </div>
                    )}
                <ul className="space-y-2">
                    {architecture.points.map(point => (
                        <li key={point} className="flex gap-2 leading-relaxed text-muted">
                            <span className="text-anchor-hover">•</span>
                            <span>{point}</span>
                        </li>
                    ))}
                </ul>
            </Section>

            <ListBlock title="Key decisions" items={study.decisions} />
            <ListBlock title="Challenges" items={study.challenges} />
            <ListBlock title="Results" items={study.results} />

            {(gallery.images.length > 0 || gallery.isAdmin) && (
                <Section title="Gallery">
                    <ProjectGallery gallery={gallery} />
                </Section>
            )}

            {project && <ProjectReviews projectId={project.id} />}
        </article>
    );
}

export default CaseStudy;
