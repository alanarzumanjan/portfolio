import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAdmin } from "../../context/AdminContext.jsx";

function AdminLogin() {
    const { isAdmin, ready, login, logout } = useAdmin();
    const navigate = useNavigate();
    const [form, setForm] = useState({ login: "", password: "" });
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSending(true);

        try {
            await login(form.login, form.password);
            navigate("/projects");
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    };

    if (!ready) return <p className="container-page text-center">Loading...</p>;

    return (
        <div className="container-page">
            <div className="card mx-auto max-w-sm p-6 sm:p-8 animate-fade-up">
                {isAdmin ? (
                    <div className="text-center">
                        <h1 className="mb-2 text-2xl font-bold">Admin</h1>
                        <p className="mb-6">You are logged in.</p>
                        <div className="flex flex-wrap justify-center gap-3">
                            <Link to="/projects" className="btn">Manage projects</Link>
                            <Link to="/admin/messages" className="btn">Messages</Link>
                            <button className="btn" onClick={logout}>Logout</button>
                        </div>
                    </div>
                ) : (
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <h1 className="text-center text-2xl font-bold">Admin login</h1>

                        <div>
                            <label className="label" htmlFor="login">Login</label>
                            <input className="field" id="login" name="login" autoComplete="username" value={form.login} onChange={handleChange} required />
                        </div>

                        <div>
                            <label className="label" htmlFor="password">Password</label>
                            <input className="field" id="password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={handleChange} required />
                        </div>

                        {error && <p className="error-text admin-error">{error}</p>}

                        <button type="submit" className="btn btn-active w-full py-2.5" disabled={sending}>
                            {sending ? "Logging in..." : "Login"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default AdminLogin;
