import { useEffect, useState } from "react";
import GitHubCalendarModule from 'react-github-calendar';
import { useTheme } from "../../context/ThemeContext.jsx";
import CvButton from "../../components/CvButton/CvButton.jsx";
import ConceptCard from "../../components/ConceptCard/ConceptCard.jsx";
import { CodeIcon, DatabaseIcon, NetworkIcon, ShieldIcon } from "../../components/ui/Icons.jsx";
import { ABOUT, ALSO_FAMILIAR, CONCEPT_GROUPS, EXPERIENCE, SKILLS } from "../../content/profile.js";

const GitHubCalendar = GitHubCalendarModule.default ?? GitHubCalendarModule;

const CONCEPT_ICONS = {
    security: ShieldIcon,
    data: DatabaseIcon,
    architecture: NetworkIcon,
    engineering: CodeIcon,
};

function useProjectIds() {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const [ids, setIds] = useState({});

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await fetch(`${backendUrl}/projects`);
                const result = await res.json();
                setIds(Object.fromEntries((result?.data ?? []).map(p => [p.title, p.id])));
            } catch (err) {
                console.error("Error loading projects:", err);
            }
        };

        fetchProjects();
    }, [backendUrl]);

    return ids;
}

function BulletList({ items }) {
    return (
        <ul className="space-y-2">
            {items.map(item => (
                <li key={item} className="flex gap-2 leading-relaxed text-muted">
                    <span className="text-hover">•</span>
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

function About() {
    const { isDark } = useTheme();
    const projectIds = useProjectIds();

    return (
        <div className="container-page space-y-10">
            <section className="animate-fade-up">
                <h2 className="section-title">Experience</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {EXPERIENCE.map(job => (
                        <div key={job.company} className="rounded-lg border border-line p-4">
                            <h3 className="mb-2 text-lg font-semibold">{job.role} · {job.company}</h3>
                            <p className="mb-4 leading-relaxed text-muted">{job.period}</p>
                            <BulletList items={job.points} />
                        </div>
                    ))}
                </div>
            </section>

            <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-14">
                <section className="animate-fade-up">
                    <h2 className="section-title">Professional Skills</h2>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
                        {SKILLS.map(group => (
                            <div key={group.title}>
                                <h3 className="mb-2 text-lg font-semibold">{group.title}</h3>
                                <BulletList items={group.items} />
                            </div>
                        ))}
                    </div>
                </section>

                <div className="space-y-10 animate-fade-up" style={{ animationDelay: "0.1s" }}>
                    <section>
                        <h2 className="section-title">About Me</h2>
                        {ABOUT.map(paragraph => (
                            <p key={paragraph} className="mt-4 leading-relaxed text-muted first-of-type:mt-0">{paragraph}</p>
                        ))}
                    </section>

                    <CvButton />
                </div>
            </div>

            <section className="animate-fade-up">
                <h2 className="section-title">Concepts in Practice</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                    {CONCEPT_GROUPS.map(group => (
                        <ConceptCard key={group.id} group={group} icon={CONCEPT_ICONS[group.id]} projectIds={projectIds} />
                    ))}
                </div>
                <h3 className="mb-2 mt-6 text-lg font-semibold">Also familiar with</h3>
                <p className="leading-relaxed text-muted">{ALSO_FAMILIAR}</p>
            </section>

            <section className="card p-5 sm:p-6">
                <h2 className="mb-4 text-center text-2xl font-bold">GitHub Activity</h2>
                <div className="overflow-x-auto pb-2 text-p">
                    <div className="mx-auto w-max">
                        <GitHubCalendar
                            username="alanarzumanjan"
                            blockSize={13}
                            blockMargin={4}
                            fontSize={14}
                            colorScheme={isDark ? "dark" : "light"}
                            hideColorLegend
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}

export default About;
