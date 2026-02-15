import React from "react";

interface SectionHeadingProps {
  children: React.ReactNode;
}

export const SectionHeading = ({ children }: SectionHeadingProps) => (
  <h2 className="text-xl font-semibold tracking-wide">{children}</h2>
);

export const Card: React.FC<React.PropsWithChildren<{ className?: string }>> = ({
  children,
  className,
}) => (
  <div
    className={
      [
        "rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-[0_12px_28px_rgba(15,23,42,0.06)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")
    }
  >
    {children}
  </div>
);

export const Tag: React.FC<React.PropsWithChildren<{ tone?: "blue" | "amber" }>> = ({
  children,
  tone = "blue",
}) => (
  <span
    className={
      tone === "blue"
        ? "inline-flex rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-900"
        : "inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900"
    }
  >
    {children}
  </span>
);
