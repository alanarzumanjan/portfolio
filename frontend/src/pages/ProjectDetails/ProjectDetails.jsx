import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Markdown from "react-markdown";
import ProjectThumb from "../../components/project/ProjectThumb.jsx";
import ProjectReviews from "../../components/project/ProjectReviews.jsx";
import ProjectGallery, { ArchitectureFigure, useGallery } from "../../components/project/ProjectGallery.jsx";
import { techChips } from "../../components/project/techChips.js";
import { MARKDOWN_COMPONENTS } from "../../components/ui/Markdown.jsx";
import Reveal from "../../components/ui/Reveal.jsx";
import CaseStudy from "./CaseStudy.jsx";
import { caseStudyBySlug } from "../../content/caseStudies.js";

function ProjectDetails() {
    const { id } = useParams();
    const study = caseStudyBySlug(id);

    return study ? <CaseStudy key={id} study={study} /> : <GenericProject key={id} id={id} />;
}

function GenericProject({ id }) {
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const gallery = useGallery(project?.id);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const res = await fetch(`${backendUrl}/projects/${id}`);
                const json = await res.json();
                setProject(json.data);
            } catch (err) {
                console.error("Error loading project:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchProject();
    }, [id, backendUrl]);

    if (loading) return <p className="container-page text-center">Loading...</p>;
    if (!project) return <p className="container-page text-center">Project not found.</p>;

    return (
        <div className="container-page space-y-8">
            <Link to="/projects" className="btn px-3 py-1.5">← Back to projects</Link>

            <section className="card grid overflow-hidden lg:grid-cols-[3fr_2fr] animate-fade-up">
                <ProjectThumb project={project} className="h-full" />
                <div className="flex flex-col gap-4 p-6">
                    <h1 className="text-2xl font-bold sm:text-3xl">{project.title}</h1>
                    <p className="whitespace-pre-line leading-relaxed">{project.description}</p>
                    <ul className="flex flex-wrap gap-2">
                        {techChips(project).map(t => <li key={t} className="chip">{t}</li>)}
                    </ul>
                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                        {project.githubUrl && (
                            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn">Repo</a>
                        )}
                        {project.liveUrl && (
                            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn">Live</a>
                        )}
                    </div>
                </div>
            </section>

            {project.caseStudy && (
                <Reveal className="card p-5 sm:p-6">
                    <h2 className="mb-4 text-xl font-bold sm:text-2xl">Case study</h2>
                    <Markdown components={MARKDOWN_COMPONENTS}>{project.caseStudy}</Markdown>
                </Reveal>
            )}

            {gallery.architecture && (
                <Reveal className="space-y-3">
                    <h2 className="text-xl font-bold sm:text-2xl">Architecture</h2>
                    <ArchitectureFigure gallery={gallery} title={project.title} />
                </Reveal>
            )}

            {(gallery.images.length > 0 || gallery.isAdmin) && (
                <Reveal className="space-y-3">
                    <h2 className="text-xl font-bold sm:text-2xl">Gallery</h2>
                    <ProjectGallery gallery={gallery} />
                </Reveal>
            )}

            <ProjectReviews projectId={id} />
        </div>
    );
}

export default ProjectDetails;
