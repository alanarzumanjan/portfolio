import { Link } from "react-router-dom";
import Markdown from "react-markdown";
import EditableSection, { MARKDOWN_COMPONENTS } from "../../components/EditableSection/EditableSection.jsx";
import { useSections } from "../../hooks/useSections.js";

const TAGLINE_COMPONENTS = {
    ...MARKDOWN_COMPONENTS,
    p: ({ children }) => <p className="mt-2 text-sm font-semi leading-relaxed text-heading first:mt-0 sm:text-base">{children}</p>,
};

const INTRO_COMPONENTS = {
    ...MARKDOWN_COMPONENTS,
    h2: ({ children }) => <h2 className="mt-3 text-xl font-semibold sm:text-2xl">{children}</h2>,
    p: ({ children }) => <p className="mt-3 text-sm leading-relaxed sm:text-base [h2+&]:mt-4">{children}</p>,
};

const renderTagline = (content) => <Markdown components={TAGLINE_COMPONENTS}>{content}</Markdown>;
const renderIntro = (content) => <Markdown components={INTRO_COMPONENTS}>{content}</Markdown>;

function Home() {
    const [sections, handleSaved] = useSections();

    return (
        <section className="container-page">
            <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[auto_1fr] md:gap-12 lg:gap-16">
                <div className="flex flex-col items-center gap-5 animate-fade-up">
                    <img
                        className="h-64 w-64 rounded-full object-cover shadow-theme sm:h-72 sm:w-72 md:h-80 md:w-80 lg:h-96 lg:w-96"
                        src="/avatar.webp"
                        width={384}
                        height={384}
                        alt="Alan Arzumanjan"
                    />
                    <EditableSection
                        className="w-full max-w-sm text-center"
                        sectionKey="home-tagline"
                        title="tagline"
                        content={sections["home-tagline"]}
                        onSaved={handleSaved}
                        heading={false}
                    >
                        {renderTagline}
                    </EditableSection>
                </div>

                <div className="animate-fade-up text-center md:text-left" style={{ animationDelay: "0.1s" }}>
                    <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">Alan Arzumanjan</h1>
                    <EditableSection
                        sectionKey="home-intro"
                        title="intro"
                        content={sections["home-intro"]}
                        onSaved={handleSaved}
                        heading={false}
                    >
                        {renderIntro}
                    </EditableSection>
                    <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                        <Link className="btn px-5 py-2.5 text-sm sm:text-base" to="/projects">My Projects</Link>
                        <Link className="btn px-5 py-2.5 text-sm sm:text-base" to="/about">About me</Link>
                        <Link className="btn px-5 py-2.5 text-sm sm:text-base" to="/contacts">Contacts</Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Home;
