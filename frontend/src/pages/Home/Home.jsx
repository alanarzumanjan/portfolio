import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EXPERIENCE, HOME, STATS, TECH_STACK } from "../../content/profile.js";
import { CASE_STUDIES } from "../../content/caseStudies.js";
import ProjectCard from "../../components/project/ProjectCard.jsx";
import ChipGroups from "../../components/ui/ChipGroups.jsx";
import Reveal from "../../components/ui/Reveal.jsx";
import Timeline from "../../components/ui/Timeline.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { ArrowIcon, DownloadIcon } from "../../components/ui/Icons.jsx";

function SectionHeader({ title, to, label }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-2">
            <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
            {to && (
                <Link to={to} className="inline-flex items-center gap-1.5 font-mono text-sm text-link hover:text-hover">
                    {label}
                    <ArrowIcon className="h-4 w-4" />
                </Link>
            )}
        </div>
    );
}

function useFeaturedProjects() {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await fetch(`${backendUrl}/projects`);
                const result = await res.json();
                const all = result?.data ?? [];
                setProjects(CASE_STUDIES
                    .map(study => all.find(p => p.title === study.title) ?? {
                        id: study.slug,
                        title: study.title,
                        description: study.tagline,
                        technologies: study.tags.join(", "),
                        githubUrl: study.repo,
                    }));
            } catch (err) {
                console.error("Error loading projects:", err);
            }
        };

        fetchProjects();
    }, [backendUrl]);

    return projects;
}

function Home() {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const featured = useFeaturedProjects();

    return (
        <div className="container-page space-y-20 sm:space-y-24">
            <section className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[auto_1fr] md:gap-12 lg:gap-16">
                <div className="flex flex-col items-center gap-5 animate-fade-up">
                    <Avatar className="h-56 w-56 sm:h-72 sm:w-72 md:h-80 md:w-80 lg:h-96 lg:w-96" size={384} />
                    <p className="w-full max-w-sm text-center text-sm font-semi leading-relaxed text-heading sm:text-base">
                        {HOME.tagline}
                    </p>
                </div>

                <div className="animate-fade-up text-center md:text-left" style={{ animationDelay: "0.1s" }}>
                    <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">Alan Arzumanjan</h1>
                    <h2 className="mt-3 text-xl font-semibold sm:text-2xl">{HOME.role}</h2>
                    <p className="mt-4 text-sm leading-relaxed sm:text-base">{HOME.intro}</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                        <Link className="btn btn-accent px-5 py-2.5 text-sm sm:text-base" to="/projects">My Projects</Link>
                        <a className="btn px-5 py-2.5 text-sm sm:text-base" href={`${backendUrl}/cv`} download>Download CV</a>
                        <Link className="btn px-5 py-2.5 text-sm sm:text-base" to="/contacts">Contacts</Link>
                    </div>
                </div>
            </section>

            <Reveal aria-label="Highlights">
                <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
                    {STATS.map(stat => (
                        <div key={stat.label} className="flex flex-col gap-1 bg-surface px-4 py-5 text-center sm:px-6">
                            <dt className="order-2 text-xs text-muted sm:text-sm">{stat.label}</dt>
                            <dd className="order-1 font-mono text-2xl font-bold text-heading sm:text-3xl">{stat.value}</dd>
                        </div>
                    ))}
                </dl>
            </Reveal>

            <Reveal>
                <SectionHeader title="Featured Projects" to="/projects" label="All projects" />
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {featured.map(project => (
                        <ProjectCard key={project.id} project={project} large />
                    ))}
                </div>
            </Reveal>

            <div className="grid gap-16 lg:grid-cols-2 lg:gap-12">
                <Reveal>
                    <SectionHeader title="Experience" to="/about" label="More about me" />
                    <Timeline items={EXPERIENCE} compact />
                </Reveal>

                <Reveal>
                    <SectionHeader title="Tech Stack" />
                    <ChipGroups groups={TECH_STACK} className="lg:grid-cols-2" />
                </Reveal>
            </div>

            <Reveal className="card flex flex-col items-center gap-5 px-6 py-10 text-center sm:py-12">
                <h2 className="text-2xl font-bold sm:text-3xl">Have a project or a role in mind?</h2>
                <p className="max-w-xl leading-relaxed text-muted">
                    I'm open to software roles and freelance work. Send a message and I'll get back to you.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                    <Link className="btn btn-accent px-5 py-2.5" to="/contacts">Contact me</Link>
                    <a className="btn px-5 py-2.5" href={`${backendUrl}/cv`} download>
                        <DownloadIcon className="h-4 w-4" />
                        Download CV
                    </a>
                </div>
            </Reveal>
        </div>
    );
}

export default Home;
