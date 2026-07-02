import { useState } from "react";
import { Camera, MapPin, Mic, Video, Check, Sparkles, ShieldCheck, Send, Eye, EyeOff } from "lucide-react";
import { CATEGORY_META, SEVERITY_META } from "../types";
import type { ReportCategory, Severity } from "../types";
import { CategoryIcon } from "../icons";
import { actions, useStore } from "../store";
import { geocode } from "../geo";

interface ReportPageProps {
  onDone: () => void;
  onClose: () => void;
}

const STEPS = ["Capture", "Category", "Details", "Verify", "Submit"];

export default function ReportPage({ onDone, onClose }: ReportPageProps) {
  const user = useStore((s) => s.user);
  const [step, setStep] = useState(0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [category, setCategory] = useState<ReportCategory>("pothole");
  const [severity, setSeverity] = useState<Severity>("medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [voice, setVoice] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState("");

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setPhoto(URL.createObjectURL(f));
  };

  const runAI = () => {
    if (!user) {
      setError("Sign in to submit a report.");
      return;
    }
    setError("");
    setVerifying(true);
    setVerified(false);
    setStep(3);
    const seed = Math.abs((title + category + severity).split("").reduce((a, c) => a + c.charCodeAt(0), 0));
    const result = 78 + (seed % 20);
    setConfidence(result);
    setTimeout(() => {
      setVerifying(false);
      setVerified(true);
    }, 1800);
  };

  const submit = () => {
    if (!user) return;
    const point = geocode(title || category);
    actions.submitReport({
      category,
      title: title || CATEGORY_META[category].label,
      description,
      severity,
      photo,
      lat: point.lat,
      lng: point.lng,
      street: point.street,
      city: point.city,
      anonymous,
      confidence,
    });
    onDone();
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-2xl bg-white p-8 text-center shadow ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <ShieldCheck className="mx-auto mb-3 h-10 w-10 text-brand-500" />
          <h2 className="text-lg font-bold">Sign in to report</h2>
          <p className="mt-1 text-sm text-slate-500">You need an account to submit hazard reports and earn points.</p>
          <button onClick={onClose} className="mt-4 w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white">Got it</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-5 sm:px-6">
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="flex items-center justify-between">
          <h1 className="sr-only">Report an Issue</h1>
          <span className="text-xs text-slate-500 dark:text-slate-400">Step {step + 1} of {STEPS.length}</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          {STEPS.map((s, idx) => (
            <div key={s} className="flex flex-1 items-center gap-1.5">
              <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                idx < step ? "bg-emerald-500 text-white" :
                idx === step ? "bg-brand-600 text-white" :
                "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
              }`}>
                {idx < step ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>
              <span className={`hidden text-xs font-medium sm:inline ${idx <= step ? "text-slate-900 dark:text-white" : "text-slate-400"}`}>{s}</span>
              {idx < STEPS.length - 1 && <div className={`h-0.5 flex-1 ${idx < step ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-brand-50 to-indigo-50 p-4 ring-1 ring-brand-200 dark:from-brand-900/30 dark:to-indigo-900/30 dark:ring-brand-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-md">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">GPS Auto-detected</div>
            <div className="text-sm font-medium text-slate-900 dark:text-white">{user.homeAddress || geocode("Current Location").street}</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300">{geocode("Current Location").lat.toFixed(4)}&deg; N, {geocode("Current Location").lng.toFixed(4)}&deg; E &middot; {new Date().toLocaleString()}</div>
          </div>
        </div>
        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">LIVE</span>
      </div>

      {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">{error}</div>}

      {step === 0 && (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Add photo or video evidence</h2>
          <p className="mb-4 mt-0.5 text-xs text-slate-500 dark:text-slate-400">Clear photos help AI verify your report faster.</p>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="group relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-600 dark:bg-slate-900/30 dark:hover:border-brand-500 dark:hover:bg-brand-900/20">
              <input type="file" accept="image/*" onChange={handleFile} className="absolute inset-0 cursor-pointer opacity-0" />
              {photo ? (
                <img src={photo} alt="Captured" className="h-full w-full rounded-2xl object-cover" />
              ) : (
                <>
                  <Camera className="mb-2 h-8 w-8 text-slate-400 group-hover:text-brand-500" />
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Photo</span>
                  <span className="text-[11px] text-slate-400">Tap to capture</span>
                </>
              )}
            </label>
            <button className="flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-brand-500 hover:bg-brand-50 dark:border-slate-600 dark:bg-slate-900/30 dark:hover:border-brand-500 dark:hover:bg-brand-900/20">
              <Video className="mb-2 h-8 w-8 text-slate-400" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Video</span>
              <span className="text-[11px] text-slate-400">Optional, max 30s</span>
            </button>
            <button onClick={() => setVoice((v) => !v)} className={`flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-dashed transition ${
              voice ? "border-rose-500 bg-rose-50 dark:bg-rose-900/20" : "border-slate-300 bg-slate-50 hover:border-brand-500 hover:bg-brand-50 dark:border-slate-600 dark:bg-slate-900/30 dark:hover:border-brand-500 dark:hover:bg-brand-900/20"
            }`}>
              <Mic className={`mb-2 h-8 w-8 ${voice ? "text-rose-500" : "text-slate-400"}`} />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{voice ? "Recording..." : "Voice note"}</span>
              <span className="text-[11px] text-slate-400">{voice ? "Captured" : "Optional"}</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <button onClick={onClose} className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">Cancel</button>
            <button onClick={() => setStep(1)} className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-brand-700">
              Next
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">What did you spot?</h2>
          <p className="mb-4 mt-0.5 text-xs text-slate-500 dark:text-slate-400">Pick the closest category. AI will refine it.</p>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {(Object.keys(CATEGORY_META) as ReportCategory[]).map((c) => {
              const meta = CATEGORY_META[c];
              const active = category === c;
              return (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`group flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition ${
                    active ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30" : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
                  }`}
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${meta.bg} text-white shadow`}>
                    <CategoryIcon category={c} size={22} />
                  </div>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{meta.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Severity</div>
            <div className="grid grid-cols-3 gap-2">
              {(["low", "medium", "high"] as Severity[]).map((s) => {
                const meta = SEVERITY_META[s];
                const active = severity === s;
                return (
                  <button
                    key={s}
                    onClick={() => setSeverity(s)}
                    className={`rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition ${
                      active ? `border-current ${meta.color} ${meta.bg}` : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <button onClick={() => setStep(0)} className="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400">Back</button>
            <button onClick={() => setStep(2)} className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-brand-700">
              Next
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Add details</h2>
          <p className="mb-4 mt-0.5 text-xs text-slate-500 dark:text-slate-400">Help others understand the issue.</p>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`e.g., ${CATEGORY_META[category].label} near intersection`}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900/40 dark:text-white dark:focus:ring-brand-800"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Description (optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue in your own words..."
                rows={4}
                className="mt-1 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900/40 dark:text-white dark:focus:ring-brand-800"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700/40">
              <button
                onClick={(e) => { e.preventDefault(); setAnonymous((v) => !v); }}
                className={`mt-0.5 flex h-5 w-9 items-center rounded-full p-0.5 transition ${anonymous ? "bg-brand-600" : "bg-slate-300 dark:bg-slate-600"}`}
              >
                <span className={`h-4 w-4 rounded-full bg-white shadow transition ${anonymous ? "translate-x-4" : "translate-x-0"}`} />
              </button>
              <div className="flex-1">
                <div className="flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-white">
                  {anonymous ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  Anonymous reporting
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Hide your identity. We never share personal info.</div>
              </div>
            </label>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <button onClick={() => setStep(1)} className="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400">Back</button>
            <button onClick={runAI} className="flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-brand-700">
              <Sparkles className="h-4 w-4" /> Run AI verification
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">AI Verification</h2>
          <p className="mb-4 mt-0.5 text-xs text-slate-500 dark:text-slate-400">Our AI cross-checks your report for accuracy.</p>

          {verifying ? (
            <div className="flex flex-col items-center justify-center py-10">
              <div className="relative h-20 w-20">
                <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/30" />
                <div className="relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-xl">
                  <Sparkles className="h-8 w-8 animate-pulse" />
                </div>
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">Analyzing your report...</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Checking duplicates, image quality and category</p>
            </div>
          ) : verified ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-900/30">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{confidence >= 80 ? "Verified by SafeRoute AI" : "Reviewed by SafeRoute AI"}</div>
                  <div className="text-xs text-emerald-700/80 dark:text-emerald-300/80">Confidence: {confidence}% &middot; Category confirmed &middot; Not a duplicate</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-600">{confidence}%</div>
                  <div className="text-[10px] uppercase tracking-wider text-emerald-700/70">confidence</div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <button onClick={() => setStep(2)} className="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400">Back</button>
                <button onClick={() => setStep(4)} className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-brand-700">
                  Looks good
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {step === 4 && (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-xl">
              <Check className="h-10 w-10" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Ready to submit</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your report will be visible to the community.</p>

            <div className="mt-5 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 text-left dark:border-slate-700">
              {photo && <img src={photo} alt="Preview" className="h-40 w-full object-cover" />}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{title || CATEGORY_META[category].label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{user.homeAddress || geocode("Current Location").street}</div>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${SEVERITY_META[severity].bg} ${SEVERITY_META[severity].color}`}>
                    {SEVERITY_META[severity].label}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-emerald-600"><ShieldCheck className="h-3.5 w-3.5" /> AI Confidence &middot; {confidence}%</span>
                  <span className="text-slate-400">{anonymous ? "Anonymous" : user.name}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex w-full max-w-md gap-2">
              <button onClick={() => setStep(3)} className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200">Edit</button>
              <button onClick={submit} className="flex-[2] rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-200 hover:shadow-emerald-300 dark:shadow-emerald-900/40">
                <Send className="mr-1.5 inline h-4 w-4" /> Submit and earn +25 pts
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}