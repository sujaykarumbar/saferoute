import { Shield, Sparkles, X, Check, Lock } from "lucide-react";

interface AuthGateProps {
  open: boolean;
  onClose: () => void;
  feature: string;
  description?: string;
  benefits?: string[];
}

/**
 * Full-screen locked overlay. Shown when a signed-out user tries to access
 * a feature that requires authentication.
 */
export default function AuthGate({ open, onClose, feature, description, benefits }: AuthGateProps) {
  if (!open) return null;

  const defaultBenefits = [
    "Submit hazard reports and earn points",
    "Like, confirm, and comment on community reports",
    "Save favorite places and access them quickly",
    "Track your personal contribution dashboard",
    "Get personalised route recommendations",
  ];

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-800" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300" aria-label="Close">
          <X className="h-4 w-4" />
        </button>

        <div className="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800 p-6 text-white">
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -left-8 -bottom-12 h-32 w-32 rounded-full bg-white/5" />
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold">Sign in to {feature}</h2>
            <p className="mt-1 text-sm text-brand-100">
              {description ?? `This feature requires a free account.`}
            </p>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">With a free account you can</div>
          <ul className="mb-5 space-y-2">
            {(benefits ?? defaultBenefits).map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <Check className="h-2.5 w-2.5" />
                </span>
                {b}
              </li>
            ))}
          </ul>

          <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/50 p-3 dark:border-brand-700 dark:bg-brand-900/20">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <div>
                <div className="text-xs font-semibold text-brand-800 dark:text-brand-200">No credit card needed</div>
                <div className="text-[11px] text-brand-700/80 dark:text-brand-300/80">Sign in takes 10 seconds. We never spam you.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Inline notice banner. Useful for showing a non-blocking auth reminder
 * at the top of a page rather than a full overlay.
 */
export function AuthNotice({ feature, onSignIn }: { feature: string; onSignIn: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-brand-300 bg-brand-50/60 px-4 py-2.5 text-xs text-brand-800 dark:border-brand-700 dark:bg-brand-900/20 dark:text-brand-200">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
        <Lock className="h-3 w-3" />
      </span>
      <span>
        <span className="font-semibold">Sign in to {feature}.</span> Your account unlocks personal data and contributions.
      </span>
      <button onClick={onSignIn} className="ml-auto rounded-lg bg-brand-600 px-3 py-1 text-[10px] font-bold text-white hover:bg-brand-700">
        Sign in
      </button>
    </div>
  );
}

/**
 * Locked card placeholder. Useful for sections that show a teaser but
 * require sign-in for the full feature (e.g. personalized dashboard).
 */
export function AuthLockedCard({ feature, onSignIn }: { feature: string; onSignIn: () => void }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-slate-700 dark:bg-slate-800/40">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
        <Shield className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">Sign in to access {feature}</h3>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Create a free account to unlock this section.</p>
      <button onClick={onSignIn} className="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-brand-700">
        Sign in or sign up
      </button>
    </div>
  );
}
