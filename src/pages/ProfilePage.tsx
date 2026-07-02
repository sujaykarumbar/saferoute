import { useState } from "react";
import { Camera, Mail, Phone, Globe, Bell, Shield, User, Edit, X, Plus, LogOut, Sparkles, AlertTriangle } from "lucide-react";
import { actions, useStore } from "../store";

export default function ProfilePage() {
  const user = useStore((s) => s.user);
  const contacts = useStore((s) => s.contacts);
  const notifPrefs = useStore((s) => s.notifPrefs);
  const defaultAnonymous = useStore((s) => s.defaultAnonymous);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [lang, setLang] = useState(user?.language ?? "English");
  const [home, setHome] = useState(user?.homeAddress ?? "");
  const [addingContact, setAddingContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", relation: "Family", phone: "" });

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-2xl bg-white p-8 text-center shadow ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <User className="mx-auto mb-3 h-10 w-10 text-brand-500" />
          <h2 className="text-lg font-bold">Sign in to view your profile</h2>
          <p className="mt-1 text-sm text-slate-500">Manage your account, contacts, and notification settings.</p>
        </div>
      </div>
    );
  }

  const Toggle = ({ on, onChange }: { on: boolean; onChange: () => void }) => (
    <button onClick={onChange} className={`relative h-6 w-11 rounded-full transition ${on ? "bg-brand-600" : "bg-slate-300 dark:bg-slate-600"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${on ? "left-5" : "left-0.5"}`} />
    </button>
  );

  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const save = () => {
    actions.updateProfile({ name, email, phone, language: lang, homeAddress: home });
    setEditing(false);
  };

  const seedDemo = () => {
    actions.seedDemoData();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-5 sm:px-6">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-800 to-indigo-900 p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-start gap-4">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20 text-3xl font-bold backdrop-blur">{initials}</div>
            <button className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-white text-brand-700 shadow">
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-sm text-brand-200">{user.email || user.phone}</p>
            <p className="text-xs text-brand-300">{user.points} safety points &middot; {user.streak} day streak</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setEditing(!editing)} className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold backdrop-blur hover:bg-white/25">
              <Edit className="h-3.5 w-3.5" /> Edit profile
            </button>
            <button onClick={() => actions.signOut()} className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold backdrop-blur hover:bg-white/25">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </section>

      {editing && (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Edit details</h2>
            <button onClick={() => setEditing(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Full name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Home address</label>
              <input value={home} onChange={(e) => setHome(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-200">Preferred language</label>
              <select value={lang} onChange={(e) => setLang(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900/40">
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
                <option>German</option>
                <option>Portuguese</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setEditing(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200">Cancel</button>
            <button onClick={save} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">Save</button>
          </div>
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Mail, label: "Email", value: user.email || "Not set" },
          { icon: Phone, label: "Phone", value: user.phone || "Not set" },
          { icon: Globe, label: "Language", value: user.language },
        ].map((it) => (
          <div key={it.label} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <it.icon className="h-3.5 w-3.5" /> {it.label}
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{it.value}</div>
          </div>
        ))}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Shield className="h-4 w-4 text-rose-500" /> Emergency contacts
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Notified instantly when you trigger SOS</p>
          </div>
          <button onClick={() => setAddingContact(true)} className="flex items-center gap-1 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700">
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>

        <div className="space-y-2">
          {contacts.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-400 dark:border-slate-700">No emergency contacts yet. Add one to enable SOS notifications.</p>
          ) : (
            contacts.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-rose-600 text-sm font-bold text-white">
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{c.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{c.relation} &middot; {c.phone || "No phone"}</div>
                </div>
                <button onClick={() => actions.removeContact(c.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {addingContact && (
          <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-900/30">
            <div className="grid gap-2 sm:grid-cols-3">
              <input value={newContact.name} onChange={(e) => setNewContact({ ...newContact, name: e.target.value })} placeholder="Name" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
              <select value={newContact.relation} onChange={(e) => setNewContact({ ...newContact, relation: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
                <option>Family</option>
                <option>Friend</option>
                <option>Colleague</option>
                <option>Other</option>
              </select>
              <input value={newContact.phone} onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })} placeholder="Phone" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            </div>
            <div className="mt-2 flex justify-end gap-2">
              <button onClick={() => setAddingContact(false)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700">Cancel</button>
              <button onClick={() => { if (newContact.name.trim()) { actions.addContact(newContact); setNewContact({ name: "", relation: "Family", phone: "" }); setAddingContact(false); } }} className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">Save</button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <div className="mb-4 flex items-center gap-2">
          <Bell className="h-4 w-4 text-brand-600" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Notification settings</h2>
        </div>

        <div className="space-y-3">
          {[
            { key: "push" as const, label: "Push notifications", desc: "Alerts for nearby hazards and SOS" },
            { key: "email" as const, label: "Email digests", desc: "Weekly summary of community activity" },
            { key: "sms" as const, label: "SMS alerts", desc: "Critical safety alerts via SMS" },
          ].map((n) => (
            <div key={n.key} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-700">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">{n.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{n.desc}</div>
              </div>
              <Toggle on={notifPrefs[n.key]} onChange={() => actions.setNotifPrefs({ [n.key]: !notifPrefs[n.key] })} />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:bg-slate-800 dark:ring-slate-700">
        <div className="mb-4 flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-600" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Privacy and Trust</h2>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-3 dark:bg-emerald-900/30">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 text-emerald-600" />
              <div>
                <div className="text-sm font-medium text-emerald-900 dark:text-emerald-200">Default to anonymous reporting</div>
                <div className="text-xs text-emerald-700/80 dark:text-emerald-300/80">Hide your name on all reports by default</div>
              </div>
            </div>
            <Toggle on={defaultAnonymous} onChange={() => actions.setDefaultAnonymous(!defaultAnonymous)} />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <button className="rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700/40">Privacy policy</button>
            <button className="rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700/40">Data and encryption</button>
            <button className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-300">Report abuse or spam</button>
            <button onClick={() => { if (confirm("Delete your account? This will erase all data.")) actions.signOut(); }} className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-left text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-300">Delete account</button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border-2 border-dashed border-brand-300 bg-gradient-to-br from-brand-50 to-indigo-50 p-5 dark:border-brand-700 dark:from-brand-900/30 dark:to-indigo-900/30">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-brand-600" />
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Need sample data?</h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Pre-fill your account with example reports, favorites, contacts and notifications to explore the full experience.</p>
            <button onClick={seedDemo} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-brand-700">
              <Sparkles className="h-3.5 w-3.5" /> Load sample data
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-rose-200 dark:bg-slate-800 dark:ring-rose-900/40">
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-500" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Danger zone</h2>
        </div>
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">Reset will erase all your data and sign you out.</p>
        <button onClick={() => { if (confirm("This will erase everything. Continue?")) actions.resetAll(); }} className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700">Reset all data</button>
      </section>

      <div className="text-center text-xs text-slate-400">
        SafeRoute AI &middot; Built for safer roads
      </div>
    </div>
  );
}