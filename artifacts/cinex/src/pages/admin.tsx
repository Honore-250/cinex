import { useState } from "react";
import { HILLTOPADS_PAGE_KEY, HILLTOPADS_BANNER_KEY } from "@/components/hilltopads-multitag-zones";
import { useQuery } from "@tanstack/react-query";
import { LockKeyhole, LogOut, RefreshCw, ShieldCheck, Eye, Play, CheckCircle2, AlertCircle, Globe2 } from "lucide-react";

type Stats = { totalEvents: number; movieStarts: number; adStarts: number; adCompletions: number; adTagConfigured: boolean; last24Hours: number; countries: { country: string; count: number }[]; events: { type: string; country: string; at: number }[]; note: string };
const api = (path: string, init?: RequestInit) => fetch(`/api${path}`, { credentials: "include", ...init });

export default function Admin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [pageZoneEnabled, setPageZoneEnabled] = useState(() => typeof window !== "undefined" && window.localStorage.getItem(HILLTOPADS_PAGE_KEY) === "true");
  const [bannerZoneEnabled, setBannerZoneEnabled] = useState(() => typeof window !== "undefined" && window.localStorage.getItem(HILLTOPADS_BANNER_KEY) === "true");
  function setZone(key: string, enabled: boolean, update: (value: boolean) => void) {
    window.localStorage.setItem(key, String(enabled));
    update(enabled);
  }
  const stats = useQuery<Stats>({ queryKey: ["scholr-admin-stats", refresh], enabled: authenticated, queryFn: async () => {
    const r = await api("/admin/stats"); if (!r.ok) { setAuthenticated(false); throw new Error("Session expired. Sign in again."); } return r.json();
  }});
  async function login(e: React.FormEvent) {
    e.preventDefault(); setLoginError("");
    try {
      const r = await api("/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const data = await r.json(); if (!r.ok) throw new Error(data.error || "Login failed");
      setAuthenticated(true); setPassword("");
    } catch (e) { setLoginError(e instanceof Error ? e.message : "Login failed"); }
  }
  async function logout() { await api("/admin/logout", { method: "POST" }); setAuthenticated(false); setUsername(""); }
  const s = stats.data;
  const count = (type: string) => type === "ad-start" ? (s?.adStarts || 0) : (s?.adCompletions || 0);
  const fmt = (n: number) => new Intl.NumberFormat().format(n);
  return <main className="min-h-screen bg-zinc-950 text-white p-4 sm:p-8">
    <div className="max-w-5xl mx-auto">
      <header className="flex items-center justify-between mb-8 border-b border-white/10 pb-5">
        <div><p className="text-primary text-sm tracking-widest font-semibold">SCHOLR / PRIVATE</p><h1 className="text-2xl sm:text-3xl font-bold mt-1">Ad Control Room</h1></div>
        {authenticated && <button onClick={logout} className="text-white/60 hover:text-white flex items-center gap-2"><LogOut size={18}/> Sign out</button>}
      </header>
      {!authenticated ? <section className="max-w-md mx-auto mt-12 bg-zinc-900 border border-white/10 rounded-2xl p-6">
        <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center mb-4"><LockKeyhole/></div>
        <h2 className="text-xl font-semibold mb-1">Administrator login</h2><p className="text-white/50 text-sm mb-5">Restricted access. Credentials are checked by the server.</p>
        <form onSubmit={login} className="space-y-3">
          <input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" placeholder="Username" className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary"/>
          <input value={password} onChange={e=>setPassword(e.target.value)} type="password" autoComplete="current-password" placeholder="Password" className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary"/>
          {loginError && <p className="text-red-400 text-sm">{loginError}</p>}
          <button className="w-full rounded-lg bg-primary text-black font-semibold p-3 flex justify-center items-center gap-2"><ShieldCheck size={18}/> Unlock dashboard</button>
        </form>
      </section> : <section>
        <div className="flex items-center justify-between mb-5"><p className="text-white/50 text-sm">Ad analytics</p><button onClick={()=>setRefresh(x=>x+1)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10"><RefreshCw size={16}/> Refresh</button></div>
        {stats.isLoading && <p className="text-white/60">Loading analytics…</p>}
        {stats.error && <p className="text-red-400">{String(stats.error)}</p>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {[["Movie starts",s?.movieStarts||0,Eye],["Events (24h)",s?.last24Hours||0,Globe2],["Ad starts",count("ad-start"),Play],["Ad completions",count("ad-complete"),CheckCircle2]].map(([label,value,Icon]:any)=><div key={label} className="bg-zinc-900 border border-white/10 rounded-xl p-4"><Icon size={18} className="text-primary mb-3"/><p className="text-white/50 text-xs">{label}</p><p className="text-2xl font-bold mt-1">{fmt(value)}</p></div>)}
        </div>
        <div className="bg-zinc-900 border border-white/10 rounded-xl p-4 mb-4">
          <h2 className="font-semibold mb-1">HilltopAds MultiTag test zones</h2>
          <p className="text-white/45 text-xs mb-4">Both zones are archived by default. Enable one at a time, then open the CINEX catalogue in this same browser to test it. Changes are saved on this browser only.</p>
          <div className="flex flex-col gap-3">
            <label className="flex items-center justify-between gap-4 text-sm"><span><strong>MultiTag Page</strong><span className="block text-xs text-white/45">Page-format test zone</span></span><input type="checkbox" checked={pageZoneEnabled} onChange={e=>setZone(HILLTOPADS_PAGE_KEY,e.target.checked,setPageZoneEnabled)} className="h-5 w-5 accent-rose-600"/></label>
            <label className="flex items-center justify-between gap-4 text-sm"><span><strong>MultiTag Banner</strong><span className="block text-xs text-white/45">Banner-format test zone</span></span><input type="checkbox" checked={bannerZoneEnabled} onChange={e=>setZone(HILLTOPADS_BANNER_KEY,e.target.checked,setBannerZoneEnabled)} className="h-5 w-5 accent-rose-600"/></label>
          </div>
          <p className="text-amber-300/80 text-xs mt-4">These third-party formats may open overlays, tabs, or other vendor-controlled ad elements. Test cautiously; archive a zone here to stop loading it on future catalogue visits. Reload the catalogue after changing a switch.</p>
        </div>
        <div className="bg-zinc-900 border border-white/10 rounded-xl p-4 mb-4"><h2 className="font-semibold mb-1">Video ad connection</h2><p className={s?.adTagConfigured ? "text-emerald-400 text-sm" : "text-amber-300 text-sm"}>{s?.adTagConfigured ? "VAST ad tag configured on server" : "VAST ad tag not configured yet"}</p><p className="text-white/40 text-xs mt-1">CINEX uses Google IMA for pre-roll rewarded movie ads. Runtime-based VAST tags can be configured by movie length. The external movie iframe still prevents mid-roll insertion and access to the stream's actual media metadata.</p></div><div className="grid md:grid-cols-2 gap-4">
          <div className="bg-zinc-900 border border-white/10 rounded-xl p-4"><h2 className="font-semibold mb-3">Approximate event activity by country</h2>{s?.countries.length ? s.countries.map(c=><div key={c.country} className="flex justify-between py-2 border-b border-white/5 text-sm"><span>{c.country}</span><strong>{fmt(c.count)} events</strong></div>) : <p className="text-white/40 text-sm">No events recorded yet.</p>}</div>
          <div className="bg-zinc-900 border border-white/10 rounded-xl p-4"><h2 className="font-semibold mb-3">Recent activity</h2>{s?.events.length ? s.events.slice(0,15).map((e,i)=><div key={i} className="flex justify-between py-2 border-b border-white/5 text-sm gap-2"><span className="capitalize">{e.type.replace("ad-","")}</span><span className="text-white/50">{e.country}</span><span className="text-white/40">{new Date(e.at).toLocaleString()}</span></div>) : <p className="text-white/40 text-sm">Waiting for ad events.</p>}</div>
        </div>
        {s?.note && <p className="text-white/40 text-xs mt-5 flex gap-2"><AlertCircle size={14} className="shrink-0"/>{s.note}</p>}
      </section>}
    </div>
  </main>;
}
