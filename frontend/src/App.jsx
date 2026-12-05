import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import { AdminProvider } from "./context/AdminContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import Analytics from "./components/Analytics.jsx";

const Home = lazy(() => import('./pages/Home/Home.jsx'));
const Projects = lazy(() => import('./pages/Projects/Projects.jsx'));
const Contacts = lazy(() => import('./pages/Contacts/Contacts.jsx'));
const About = lazy(() => import('./pages/About/About.jsx'));
const ProjectDetails = lazy(() => import("./pages/ProjectDetails/ProjectDetails.jsx"));
const AdminLogin = lazy(() => import("./pages/Admin/Login.jsx"));
const Messages = lazy(() => import("./pages/Admin/Messages.jsx"));

function App() {
  return (
    <ThemeProvider>
      <AdminProvider>
        <Router>
          <Analytics />
          <Header />
          <main className="flex-1 py-8 sm:py-12">
            <Suspense fallback={<p className="container-page text-center">Loading...</p>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:id" element={<ProjectDetails />} />
                <Route path="/contacts" element={<Contacts />} />
                <Route path="/about" element={<About />} />
                <Route path="/admin" element={<AdminLogin />} />
                <Route path="/admin/messages" element={<Messages />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </Router>
      </AdminProvider>
    </ThemeProvider>
  );
}

export default App;
