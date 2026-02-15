import { Link } from "react-router-dom";

export const NotFoundPage = () => {
  return (
    <main className="mx-auto flex min-h-[100vh] w-full max-w-5xl flex-col items-center justify-center gap-4 px-4">
      <h1 className="text-6xl font-black">404</h1>
      <p className="text-slate-600">This page cannot be found.</p>
      <Link className="rounded-xl bg-slate-900 px-4 py-2 text-white" to="/marketplace">
        Go to marketplace
      </Link>
    </main>
  );
};
