import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/state/AuthContext";

export const SiteHeader = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const baseLink =
    "flex items-center gap-4 px-3 py-2 rounded-full border border-slate-200 bg-white/80 backdrop-blur shadow-sm";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
        <Link to="/marketplace" className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-700 text-white">R</span>
          <span>Refinder</span>
        </Link>

        <nav className="hidden gap-1 sm:flex">
          <Link className={baseLink} to="/marketplace">
            Marketplace
          </Link>
          {user ? (
            <>
              <Link to="/marketplace/selling" className={baseLink}>
                Seller Dashboard
              </Link>
              <Link to="/marketplace/messages/buying" className={baseLink}>Messages</Link>
              <button
                onClick={() => navigate("/marketplace/selling/new")}
                className={baseLink}
                type="button"
              >
                Create Listing
              </button>
            </>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="text-sm text-slate-600">{user.displayName}</span>
              <button
                onClick={signOut}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                type="button"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
