import { useState } from "react";
import { imageSrc } from "../ui/ProjectImage.jsx";
import { projectMeta } from "../../content/projectMeta.js";

const TERMINAL_CATEGORIES = ["Console Apps", "Algorithms"];

function ProjectThumb({ project, className = "" }) {
    const terminal = TERMINAL_CATEGORIES.includes(project.category);
    const [failed, setFailed] = useState(false);
    const meta = projectMeta(project);
    const src = project.imageUrl ? imageSrc(project.imageUrl) : null;

    return (
        <div className={`overflow-hidden bg-[#0d1117] ${className}`}>
            <div className="flex h-7 items-center gap-1.5 border-b border-white/10 bg-[#161b22] px-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-2 truncate font-mono text-[11px] text-white/50">
                    {terminal ? `~/${project.title.split(" ")[0].toLowerCase()} $` : "https://"}
                </span>
            </div>
            <div className="relative aspect-video">
                {src && !failed
                    ? (
                        <img
                            src={src}
                            alt={project.title}
                            loading="lazy"
                            onError={() => setFailed(true)}
                            className={`absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] ${meta.dim ? "brightness-[0.85]" : ""}`}
                        />
                    )
                    : (
                        <div className="absolute inset-0 flex items-center justify-center p-4">
                            <span className="text-center font-mono text-lg font-semibold text-[#58a6ff]">
                                {terminal ? "> " : ""}{project.title}
                            </span>
                        </div>
                    )}
            </div>
        </div>
    );
}

export default ProjectThumb;
