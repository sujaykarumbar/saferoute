import { useEffect, useState } from "react";
import { AlertTriangle, Phone, X } from "lucide-react";
import { useStore } from "../store";
import { geocode } from "../geo";

interface SOSButtonProps {
  variant?: "floating" | "inline";
}

export default function SOSButton({ variant = "floating" }: SOSButtonProps) {
  const [open, setOpen] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [armed, setArmed] = useState(false);
  const contacts = useStore((s) => s.contacts);
  const user = useStore((s) => s.user);

  useEffect(() => {
    if (!armed) return;
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [armed, countdown]);

  const trigger = () => {
    setOpen(false);
    setArmed(true);
    setCountdown(5);
  };

  const cancel = () => {
    setArmed(false);
    setCountdown(5);
  };

  if (variant === "inline") {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-200 hover:shadow-rose-300 dark:shadow-rose-900/40"
      >
        <AlertTriangle className="h-4 w-4" /> Emergency SOS
      </button>
    );
  }

  const contactsCount = Math.max(1, contacts.filter((c) => c.phone).length);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="sos-pulse fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-2xl shadow-rose-500/40 ring-4 ring-rose-200/60 transition hover:scale-105 sm:bottom-6 sm:h-16 sm:w-16"
        title="Emergency SOS"
        aria-label="Emergency SOS"
      >
        <AlertTriangle className="h-6 w-6 sm:h-7 sm:w-7" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800" onClick={(e) => e.stopPropagation()}>
            <div className="relative bg-gradient-to-br from-rose-600 to-red-700 p-6 text-white">
              <button onClick={() => setOpen(false)} className="absolute right-4 top-4 rounded-full bg-white/20 p-1.5 hover:bg-white/30">
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Emergency SOS</h3>
                  <p className="text-sm text-rose-100">One-tap help is here.</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 p-6">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                We'll share your live location with your emergency contacts and the nearest help centers.
              </p>

              {contacts.length > 0 && contacts.some((c) => c.phone) && (
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900/40">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Notify {contactsCount} contact{contactsCount > 1 ? "s" : ""}</div>
                  <div className="space-y-1">
                    {contacts.filter((c) => c.phone).map((c) => (
                      <div key={c.id} className="flex items-center gap-2 text-xs">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">{c.name.charAt(0)}</span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">{c.name}</span>
                        <span className="text-slate-400">{c.phone}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-2">
                <a href="tel:911" className="flex items-center justify-between rounded-xl bg-rose-50 p-3 ring-1 ring-rose-200 hover:bg-rose-100 dark:bg-rose-900/30 dark:ring-rose-800 dark:hover:bg-rose-900/50">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600 text-white">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">Police (911)</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Emergency services</div>
                    </div>
                  </div>
                  <Phone className="h-4 w-4 text-rose-600" />
                </a>
                <a href="tel:911" className="flex items-center justify-between rounded-xl bg-rose-50 p-3 ring-1 ring-rose-200 hover:bg-rose-100 dark:bg-rose-900/30 dark:ring-rose-800 dark:hover:bg-rose-900/50">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600 text-white">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">Ambulance</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Medical emergency</div>
                    </div>
                  </div>
                  <Phone className="h-4 w-4 text-rose-600" />
                </a>
                <a href="tel:911" className="flex items-center justify-between rounded-xl bg-rose-50 p-3 ring-1 ring-rose-200 hover:bg-rose-100 dark:bg-rose-900/30 dark:ring-rose-800 dark:hover:bg-rose-900/50">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600 text-white">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">Fire</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Fire emergency</div>
                    </div>
                  </div>
                  <Phone className="h-4 w-4 text-rose-600" />
                </a>
              </div>

              {!user && (
                <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">Sign in to enable automatic contact notification.</p>
              )}

              <button
                onClick={trigger}
                className="w-full rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-rose-200 hover:shadow-rose-300"
              >
                Trigger Emergency Alert
              </button>
            </div>
          </div>
        </div>
      )}

      {armed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-rose-900/80 backdrop-blur">
          <div className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl dark:bg-slate-800">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-rose-100 text-3xl font-bold text-rose-600 sos-pulse">
              SOS
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Alerting in {countdown}s</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Sharing your live location ({geocode("Current Location").street}) and notifying {contactsCount} emergency contact{contactsCount > 1 ? "s" : ""}.
            </p>
            <button
              onClick={cancel}
              className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800 dark:bg-slate-700"
            >
              Cancel Alert
            </button>
          </div>
        </div>
      )}
    </>
  );
}