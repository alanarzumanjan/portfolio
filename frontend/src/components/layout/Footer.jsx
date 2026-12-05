function Footer() {
    return (
        <footer className="border-t border-line bg-surface">
            <div className="container-page py-6 text-center">
                <p className="text-sm text-footer">© {new Date().getFullYear()} Alan Arzumanjan. All rights reserved.</p>
            </div>
        </footer>
    );
}

export default Footer;
