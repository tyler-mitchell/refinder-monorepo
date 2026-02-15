import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { useAuth } from "@/state/AuthContext";

export const LoginPage = () => {
  const { signIn, error, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const next = (location.state as { from?: { pathname?: string } } | undefined)?.from?.pathname ?? "/marketplace";
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await signIn(email, password);
    if (ok) {
      navigate(next, { replace: true });
    }
  };

  const signInDemoUser = async (demoEmail: string) => {
    const demoPassword = "password";
    setEmail(demoEmail);
    setPassword(demoPassword);
    const ok = await signIn(demoEmail, demoPassword);
    if (ok) {
      navigate(next, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-cyan-50/90 to-white">
      <SiteHeader />
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-4 pt-16 md:p-8">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border bg-white p-6 shadow-panel">
          <label className="block">
            <span className="mb-1 block text-sm text-slate-700">Email</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
              type="email"
              required
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm text-slate-700">Password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
              type="password"
              required
            />
          </label>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">Demo accounts</p>
          <p className="mt-1 text-xs text-slate-600">
            Use these seeded users to quickly view buyer and seller routes.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => void signInDemoUser("buyer@refinder.example")}
              disabled={loading}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 disabled:opacity-60"
            >
              Sign in as buyer
            </button>
            <button
              type="button"
              onClick={() => void signInDemoUser("seller@refinder.example")}
              disabled={loading}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 disabled:opacity-60"
            >
              Sign in as seller
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Shared demo password: <code>password</code>
          </p>
        </section>
        <p className="text-sm text-slate-600">
          New user? <Link to="/signup" className="font-semibold text-cyan-700">Create account</Link>
        </p>
      </main>
    </div>
  );
};
