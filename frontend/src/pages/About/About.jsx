import GitHubCalendarModule from 'react-github-calendar';
import { useTheme } from "../../context/ThemeContext.jsx";
import CvButton from "../../components/CvButton/CvButton.jsx";
import { ABOUT, ALSO_FAMILIAR, CONCEPTS, EXPERIENCE, SKILLS } from "../../content/profile.js";

const GitHubCalendar = GitHubCalendarModule.default ?? GitHubCalendarModule;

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

                    <section>
                        <h2 className="section-title">Theoretical & Practical Concepts</h2>
                        <ul className="space-y-2">
                            {CONCEPTS.map(concept => (
                                <li key={concept.label} className="flex gap-2 leading-relaxed text-muted">
                                    <span className="text-hover">•</span>
                                    <span><strong className="text-hover">{concept.label}:</strong> {concept.text}</span>
                                </li>
                            ))}
                        </ul>
                        <h3 className="mb-2 mt-6 text-lg font-semibold">Also familiar with</h3>
                        <p className="leading-relaxed text-muted">{ALSO_FAMILIAR}</p>
                    </section>

                    <CvButton />
                </div>
            </div>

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
