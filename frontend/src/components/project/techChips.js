import { projectMeta } from "../../content/projectMeta.js";

export const cardTags = (project) => projectMeta(project).tags ?? techChips(project).slice(0, 4);

export function techChips(project) {
    const raw = [project.languages, project.technologies].filter(Boolean).join(",");
    const seen = new Set();

    return raw
        .split(/[,()]/)
        .map(t => t.trim())
        .filter(Boolean)
        .filter(t => {
            const key = t.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
}
