import React from "react";
import { Link } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";

export const LandingPage = () => {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto flex min-h-[calc(100vh-72px)] max-w-7xl flex-col justify-center gap-8 px-4 py-12 md:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <p className="inline-flex rounded-full bg-cyan-100 px-4 py-1 text-sm font-semibold text-cyan-700">
              Reuse marketplace for builders
            </p>
            <h1 className="text-4xl font-black leading-tight text-slate-900 md:text-6xl">
              The circular economy for construction materials.
            </h1>
            <p className="max-w-xl text-lg text-slate-600">
              Discover, post, and trade reclaimed building materials with built-in maps and direct
              in-app conversations.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/marketplace"
                className="rounded-full bg-slate-900 px-8 py-3 text-base font-semibold text-white"
              >
                Explore marketplace
              </Link>
              <Link
                to="/signup"
                className="rounded-full border border-slate-300 px-8 py-3 text-base font-semibold"
              >
                Create account
              </Link>
            </div>
          </div>
          <div className="rounded-3xl border border-white/70 bg-white/80 p-8 shadow-panel">
            <h2 className="text-2xl font-semibold">How it works</h2>
            <ol className="mt-6 space-y-4 text-sm text-slate-700">
              <li className="rounded-xl border border-slate-200 p-3">1. Browse a nearby listing or post material</li>
              <li className="rounded-xl border border-slate-200 p-3">2. Message the seller directly</li>
              <li className="rounded-xl border border-slate-200 p-3">3. Agree on pickup location and pricing</li>
            </ol>
          </div>
        </div>
      </main>
    </div>
  );
};
