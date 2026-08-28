import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import Logo from "./Logo";

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <div className="px-6 md:px-10 py-5">
        <Logo />
      </div>
      <div className="flex-1 grid place-items-center px-6 pb-12">
        <div className="w-full max-w-md">
          <div className="bg-sand/50 rounded-[2rem] p-8 md:p-10 shadow-sm">
            <h1 className="font-display text-3xl font-600">{title}</h1>
            <p className="text-ink-soft mt-2 mb-7">{subtitle}</p>
            {children}
          </div>
          <p className="text-center text-sm text-ink-soft mt-6">{footer}</p>
        </div>
      </div>
    </div>
  );
}

export function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block mb-4">
      <span className="block text-sm font-700 mb-1.5 text-ink">{label}</span>
      <input
        {...props}
        className="w-full rounded-2xl bg-cream border border-sand px-4 py-3 text-ink placeholder:text-ink-soft/60 focus:border-terracotta outline-none transition"
      />
    </label>
  );
}

export function SubmitButton({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="w-full rounded-2xl bg-terracotta text-cream font-800 py-3.5 hover:bg-clay transition shadow disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  );
}

export function AuthLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-800 text-terracotta hover:text-clay transition">
      {children}
    </Link>
  );
}
