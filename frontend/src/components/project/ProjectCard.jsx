import { Link } from "react-router-dom";
import ProjectThumb from "./ProjectThumb.jsx";
import { cardTags } from "./techChips.js";
import { caseStudyByTitle } from "../../content/caseStudies.js";
import { ArrowIcon } from "../ui/Icons.jsx";

export const projectUrl = (project) => {
    const study = caseStudyByTitle(project.title);
    return `/projects/${study ? study.slug : project.id}`;
};

function ProjectCard({ project, large = false, onEdit }) {
    const study = caseStudyByTitle(project.title);
    const url = projectUrl(project);
    const chips = cardTags(project);

    return (
        <article className="card lift group relative flex h-full flex-col overflow-hidden">
            {study?.featured && (
                <span className="absolute right-3 top-10 z-10 rounded-full bg-hover px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-white shadow-theme">
                    Featured
                </span>
            )}

            <Link to={url} className="block" tabIndex={-1} aria-hidden="true">
                <ProjectThumb project={project} />
            </Link>

            <div className="flex flex-1 flex-col gap-3 p-5">
                <h2 className={`font-semibold leading-snug ${large ? "text-xl" : "text-lg"}`}>
                    <Link to={url} className="hover:text-anchor-hover">{project.title}</Link>
                </h2>
                <p className={`text-sm leading-relaxed ${large ? "line-clamp-4" : "line-clamp-3"}`} title={project.description}>
                    {study?.tagline && large ? study.tagline : project.description}
                </p>
                {chips.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5">
                        {chips.map(t => <li key={t} className="chip px-2.5 py-0.5">{t}</li>)}
                    </ul>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                    {onEdit && (
                        <button className="btn px-3 py-1.5" onClick={() => onEdit(project)}>Edit</button>
                    )}
                    {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn px-3 py-1.5">Live</a>
                    )}
                    {project.githubUrl && (
                        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn px-3 py-1.5">Repo</a>
                    )}
                    <Link to={url} className="btn btn-accent ml-auto px-3 py-1.5">
                        {study ? "Case study" : "Read more"}
                        <ArrowIcon className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default ProjectCard;
