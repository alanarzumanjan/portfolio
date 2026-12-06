import { Link } from "react-router-dom";
import { HOME } from "../../content/profile.js";

function Home() {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    return (
        <section className="container-page">
            <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[auto_1fr] md:gap-12 lg:gap-16">
                <div className="flex flex-col items-center gap-5 animate-fade-up">
                    <img
                        className="h-64 w-64 rounded-full object-cover shadow-theme sm:h-72 sm:w-72 md:h-80 md:w-80 lg:h-96 lg:w-96"
                        src="/alan.webp"
                        width={384}
                        height={384}
                        alt="Alan Arzumanjan"
                    />
                    <p className="w-full max-w-sm text-center text-sm font-semi leading-relaxed text-heading sm:text-base">
                        {HOME.tagline}
                    </p>
                </div>

                <div className="animate-fade-up text-center md:text-left" style={{ animationDelay: "0.1s" }}>
                    <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">Alan Arzumanjan</h1>
                    <h2 className="mt-3 text-xl font-semibold sm:text-2xl">{HOME.role}</h2>
                    <p className="mt-4 text-sm leading-relaxed sm:text-base">{HOME.intro}</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                        <Link className="btn px-5 py-2.5 text-sm sm:text-base" to="/projects">My Projects</Link>
                        <a className="btn px-5 py-2.5 text-sm sm:text-base" href={`${backendUrl}/cv`} download>Download CV</a>
                        <Link className="btn px-5 py-2.5 text-sm sm:text-base" to="/contacts">Contacts</Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Home;
