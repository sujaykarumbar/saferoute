import { useState, useEffect } from "react";
import { Shield, Mail, Phone, X, Check, Sparkles, LogIn, UserPlus, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react";
import { actions, useStore } from "../store";

interface AuthPageProps {
  onClose: () => void;
  onAuthed: () => void;
}

type Mode = "signup" | "login";
type Method = "email" | "phone" | "google";

// Demo accounts the user can pick from (so login actually works)
const DEMO_ACCOUNTS = [
  { name: "Ananya Sharma", email: "ananya@example.com", password: "demo1234" },
  { name: "Demo Citizen", email: "demo@saferoute.ai", password: "demo1234" },
  { name: "Test User", email: "test@example.com", password: "test1234" },
];

export default function AuthPage({ onClose, onAuthed }: AuthPageProps) {
  const existingUser = useStore((s) => s.user);

  // ALWAYS start on the Sign up page. Even when the user closes the modal
  // and re-opens it from the top nav, it should default to "Create account"
  // for a brand-new visitor.
  const [mode, setMode] = useState<Mode>("signup");
  const [method, setMethod] = useState<Method>("email");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [language, setLanguage] = useState("English");
  const [homeAddress, setHomeAddress] = useState("");

  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState<string>("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showOtpHint, setShowOtpHint] = useState(false);

  // Reset transient state when method/mode changes
  useEffect(() => {
    setError("");
    setSuccess("");
    setOtp("");
    setOtpSent(false);
    setShowOtpHint(false);
  }, [method, mode]);

  const isAuthed = !!existingUser;

  const closeAndFinish = () => {
    onAuthed();
    onClose();
  };

  // Generate a 6-digit OTP and "send" it (we display it inline for the demo)
  const sendOtp = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpSent(true);
    setShowOtpHint(true);
    // Auto-hide hint after 10s
    setTimeout(() => setShowOtpHint(false), 10000);
  };

  const validate = (): boolean => {
    setError("");
    if (mode === "signup") {
      if (!name.trim()) { setError("Please enter your name."); return false; }
      if (method === "email" && contact && !contact.includes("@")) { setError("Please enter a valid email."); return false; }
      if (method === "phone" && contact && contact.replace(/\D/g, "").length < 7) { setError("Please enter a valid phone number."); return false; }
    } else {
      // Login mode
      if (!contact.trim()) { setError(`Please enter your ${method === "phone" ? "phone number" : "email"}.`); return false; }
      if (method === "email" && !contact.includes("@")) { setError("Please enter a valid email."); return false; }
      if (method === "phone" && contact.replace(/\D/g, "").length < 7) { setError("Please enter a valid phone number."); return false; }
      if (!password.trim() && method !== "phone") { setError("Please enter your password."); return false; }
    }
    return true;
  };

  const submit = () => {
    if (!validate()) return;

    if (method === "phone" && mode === "signup" && !otpSent) {
      sendOtp();
      return;
    }

    // For phone signup/login with OTP: verify
    if (method === "phone" && otpSent) {
      if (otp !== generatedOtp) {
        setError("Incorrect code. Please check the demo code shown above.");
        return;
      }
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const finalName = name.trim() || (contact.split("@")[0] ?? "Citizen");
        actions.signUp({
          name: finalName,
          email: method === "email" || method === "google" ? contact : "",
          phone: method === "phone" ? contact : "",
          language,
          homeAddress,
          method,
        });
        setSuccess(`Welcome, ${finalName}! Account created.`);
        setTimeout(closeAndFinish, 600);
      } else {
        // LOGIN: try to match against existing user
        if (existingUser && existingUser.email === contact && method === "email") {
          setSuccess(`Welcome back, ${existingUser.name.split(" ")[0]}!`);
          setTimeout(closeAndFinish, 600);
          return;
        }
        // Try demo accounts
        const demo = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === contact.toLowerCase() && (a.password === password || password === ""));
        if (demo) {
          actions.signUp({
            name: demo.name,
            email: demo.email,
            phone: "",
            language: "English",
            homeAddress: "Main Road, Central District",
            method: "email",
          });
          setSuccess(`Welcome back, ${demo.name.split(" ")[0]}!`);
          setTimeout(closeAndFinish, 600);
          return;
        }
        // No match — offer to create account instead
        setError("No account found with that email. Try one of the demo accounts below, or switch to Sign up.");
        setBusy(false);
        return;
      }
    } catch (e) {
      setError("Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  const quickDemo = () => {
    setBusy(true);
    actions.signUp({
      name: "Citizen User",
      email: "you@example.com",
      phone: "+1 555-0100",
      language: "English",
      homeAddress: "Main Road, Central District",
      method: "email",
    });
    actions.seedDemoData();
    setSuccess("Sample account loaded.");
    setTimeout(closeAndFinish, 600);
  };

  const useDemoAccount = (email: string, pwd: string) => {
    setContact(email);
    setPassword(pwd);
    setMode("login");
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto overflow-x-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-800" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300" aria-label="Close">
          <X className="h-4 w-4" />
        </button>

        <div className="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800 p-6 text-white">
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -left-8 -bottom-12 h-32 w-32 rounded-full bg-white/5" />
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <Shield className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-2xl font-bold">
              {mode === "signup" ? "Join SafeRoute" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-brand-100">
              {mode === "signup"
                ? "Help make your city safer, one report at a time."
                : "Sign in to continue your safety journey."}
            </p>
          </div>
        </div>

        {isAuthed ? (
          <div className="p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold">You're already signed in.</p>
            <p className="mt-1 text-xs text-slate-500">Welcome back, {existingUser?.name.split(" ")[0]}.</p>
            <button onClick={closeAndFinish} className="mt-4 w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              Continue
            </button>
          </div>
        ) : (
          <div className="p-6">
            {/* Mode toggle */}
            <div className="mb-5 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-700">
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  mode === "signup" ? "bg-white text-slate-900 shadow dark:bg-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" /> Sign up
              </button>
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  mode === "login" ? "bg-white text-slate-900 shadow dark:bg-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" /> Log in
              </button>
            </div>

            {/* Method picker */}
            <div className="mb-4 grid grid-cols-3 gap-2">
              <button
                onClick={() => setMethod("google")}
                className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-xs font-semibold transition ${
                  method === "google" ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30" : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-base font-bold text-slate-800 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:text-white dark:ring-slate-700">G</span>
                Google
              </button>
              <button
                onClick={() => setMethod("email")}
                className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-xs font-semibold transition ${
                  method === "email" ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30" : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow">
                  <Mail className="h-4 w-4" />
                </span>
                Email
              </button>
              <button
                onClick={() => setMethod("phone")}
                className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-xs font-semibold transition ${
                  method === "phone" ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30" : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow">
                  <Phone className="h-4 w-4" />
                </span>
                Phone
              </button>
            </div>

            {/* Method forms */}
            {method === "google" && (
              <div className="space-y-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                />
                <input
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                />
                <button
                  onClick={submit}
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <span className="inline-block h-4 w-4 rounded-full bg-gradient-to-br from-rose-500 via-yellow-500 to-emerald-500" />
                  Continue with Google
                </button>
              </div>
            )}

            {method === "email" && (
              <div className="space-y-2">
                {mode === "signup" && (
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                  />
                )}
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                  />
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-10 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {mode === "signup" && (
                  <>
                    <input
                      value={homeAddress}
                      onChange={(e) => setHomeAddress(e.target.value)}
                      placeholder="Home address (optional)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                    />
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                    >
                      <option>English</option>
                      <option>Spanish</option>
                      <option>French</option>
                      <option>German</option>
                      <option>Portuguese</option>
                    </select>
                  </>
                )}

                {/* Demo accounts shortcut when in login mode */}
                {mode === "login" && (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2.5 dark:border-slate-600 dark:bg-slate-900/40">
                    <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Quick demo accounts</div>
                    <div className="flex flex-wrap gap-1.5">
                      {DEMO_ACCOUNTS.map((a) => (
                        <button
                          key={a.email}
                          type="button"
                          onClick={() => useDemoAccount(a.email, a.password)}
                          className="rounded-lg bg-white px-2 py-1 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-brand-50 hover:ring-brand-300 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
                        >
                          {a.email}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={submit}
                  disabled={busy}
                  className="w-full rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/20 disabled:opacity-50"
                >
                  {busy ? "Working..." : mode === "signup" ? "Create account" : "Sign in"}
                </button>
              </div>
            )}

            {method === "phone" && (
              <div className="space-y-2">
                {mode === "signup" && (
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                  />
                )}
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+1 555-0100"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                  />
                </div>

                {otpSent && (
                  <>
                    {showOtpHint && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
                        <div className="font-semibold">Demo code: <span className="rounded bg-white px-1.5 py-0.5 font-mono text-amber-900 dark:bg-slate-800 dark:text-amber-100">{generatedOtp}</span></div>
                        <div className="mt-0.5 text-[10px] text-amber-700/80 dark:text-amber-300/80">In production this would be sent via SMS.</div>
                      </div>
                    )}
                    <div>
                      <div className="mb-1 text-xs text-slate-500 dark:text-slate-400">Enter the 6-digit code</div>
                      <div className="flex gap-2">
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                          <input
                            key={i}
                            maxLength={1}
                            inputMode="numeric"
                            value={otp[i] ?? ""}
                            onChange={(e) => {
                              const v = e.target.value.replace(/[^0-9]/g, "");
                              setOtp((s) => s.padEnd(i, " ").split("").map((c, idx) => (idx === i ? v : c)).join("").trimEnd());
                              if (v && i < 5) {
                                const next = document.querySelectorAll<HTMLInputElement>('input[maxlength="1"]')[i + 1];
                                next?.focus();
                              }
                            }}
                            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 text-center text-lg font-bold outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40"
                          />
                        ))}
                      </div>
                      <button onClick={sendOtp} type="button" className="mt-1 text-[11px] text-brand-600 hover:underline dark:text-brand-400">Resend code</button>
                    </div>
                  </>
                )}

                {!otpSent && (
                  <button
                    onClick={sendOtp}
                    disabled={busy}
                    className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 px-4 py-3 text-sm font-bold text-white shadow disabled:opacity-50"
                  >
                    Send OTP
                  </button>
                )}

                {otpSent && (
                  <button
                    onClick={submit}
                    disabled={busy || otp.length < 6}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 px-4 py-3 text-sm font-bold text-white shadow disabled:opacity-50"
                  >
                    <Check className="h-4 w-4" />
                    {mode === "login" ? "Verify and sign in" : "Verify and continue"}
                  </button>
                )}
              </div>
            )}

            {/* Feedback */}
            {error && (
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="mt-3 flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Sample data */}
            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-700">
              <button
                onClick={quickDemo}
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand-300 bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50 dark:border-brand-700 dark:bg-brand-900/30 dark:text-brand-300 dark:hover:bg-brand-900/50"
              >
                <Sparkles className="h-4 w-4" /> Try with sample data
              </button>
              <p className="mt-2 text-center text-[10px] text-slate-400">Pre-fills account, sample reports, favorites and notifications.</p>
            </div>

            <p className="mt-3 text-center text-[11px] text-slate-400">
              By continuing, you agree to our <span className="text-brand-600 hover:underline">Terms</span> and <span className="text-brand-600 hover:underline">Privacy Policy</span>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}