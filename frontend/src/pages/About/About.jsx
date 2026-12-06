import GitHubCalendarModule from 'react-github-calendar';
import { useTheme } from "../../context/ThemeContext.jsx";
import CvButton from "../../components/CvButton/CvButton.jsx";
import ConceptCard from "../../components/ConceptCard/ConceptCard.jsx";
import ChipGroups from "../../components/ui/ChipGroups.jsx";
import Reveal from "../../components/ui/Reveal.jsx";
import Timeline from "../../components/ui/Timeline.jsx";
import { CodeIcon, DatabaseIcon, NetworkIcon, ShieldIcon } from "../../components/ui/Icons.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { ABOUT, ALSO_FAMILIAR, CONCEPT_GROUPS, EXPERIENCE, SKILLS } from "../../content/profile.js";

const GitHubCalendar = GitHubCalendarModule.default ?? GitHubCalendarModule;

const CONCEPT_ICONS = {
    security: ShieldIcon,
    data: DatabaseIcon,
    architecture: NetworkIcon,
    engineering: CodeIcon,
};

function About() {
    const { isDark } = useTheme();

    return (
        <div className="container-page space-y-16">
            <section className="grid items-start gap-8 animate-fade-up lg:grid-cols-[auto_1fr] lg:gap-12">
                <Avatar className="h-40 w-40 sm:h-48 sm:w-48" size={192} />
                <div>
                    <h1 className="section-title">About Me</h1>
                    <div className="space-y-4">
                        {ABOUT.map(paragraph => (
                            <p key={paragraph} className="leading-relaxed text-muted">{paragraph}</p>
                        ))}
                    </div>
                    <div className="mt-6">
                        <CvButton />
                    </div>
                </div>
            </section>

            <Reveal>
                <h2 className="section-title">Experience</h2>
                <Timeline items={EXPERIENCE} />
            </Reveal>

            <Reveal>
                <h2 className="section-title">Skills</h2>
                <ChipGroups groups={SKILLS} />
            </Reveal>

            <Reveal>
                <h2 className="section-title">Concepts in Practice</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                    {CONCEPT_GROUPS.map(group => (
                        <ConceptCard key={group.id} group={group} icon={CONCEPT_ICONS[group.id]} />
                    ))}
                </div>
                <h3 className="mb-2 mt-6 text-lg font-semibold">Also familiar with</h3>
                <p className="leading-relaxed text-muted">{ALSO_FAMILIAR}</p>
            </Reveal>

            <Reveal className="card p-5 sm:p-6">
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
            </Reveal>
        </div>
    );
}

export default About;
