import SocialLinks from "../ui/SocialLinks.jsx";

function Footer() {
    return (
        <footer className="border-t border-line bg-surface">
            <div className="container-page flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
                <p className="font-mono text-sm text-footer">© 2026 Alan Arzumanjan</p>
                <SocialLinks />
            </div>
        </footer>
    );
}

export default Footer;
