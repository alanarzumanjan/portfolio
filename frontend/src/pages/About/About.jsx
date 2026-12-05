import GitHubCalendarModule from 'react-github-calendar';
import Markdown from "react-markdown";
import { useTheme } from "../../context/ThemeContext.jsx";
import EditableSection, { MARKDOWN_COMPONENTS } from "../../components/EditableSection/EditableSection.jsx";
import { useSections } from "../../hooks/useSections.js";
import CvButton from "../../components/CvButton/CvButton.jsx";

const GitHubCalendar = GitHubCalendarModule.default ?? GitHubCalendarModule;

const renderMarkdown = (content) => (
    <Markdown components={MARKDOWN_COMPONENTS}>{content}</Markdown>
);

const renderSkills = (content) => (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
        {content.split(/\n(?=### )/).map((group, i) => (
            <div key={i}>{renderMarkdown(group)}</div>
        ))}
    </div>
);

function About() {
    const { isDark } = useTheme();
    const [sections, handleSaved] = useSections();

    return (
        <div className="container-page space-y-10">
            <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-14">
                <EditableSection
                    className="animate-fade-up"
                    sectionKey="skills"
                    title="Professional Skills"
                    content={sections.skills}
                    onSaved={handleSaved}
                >
                    {renderSkills}
                </EditableSection>

                <div className="space-y-10 animate-fade-up" style={{ animationDelay: "0.1s" }}>
                    <EditableSection
                        sectionKey="about"
                        title="About Me"
                        content={sections.about}
                        onSaved={handleSaved}
                    >
                        {renderMarkdown}
                    </EditableSection>

                    <EditableSection
                        sectionKey="concepts"
                        title="Theoretical & Practical Concepts"
                        content={sections.concepts}
                        onSaved={handleSaved}
                    >
                        {renderMarkdown}
                    </EditableSection>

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
