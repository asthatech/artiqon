import { useEffect, useState } from "react";
import { loginAdmin, logoutAdmin, subscribeAuth } from "../lib/api";
import { isConfigured } from "../firebase";
import { BRAND } from "../config";
import { usePageMeta } from "../lib/seo";
import Overview from "./admin/Overview";
import Orders from "./admin/Orders";
import Products from "./admin/Products";
import Content from "./admin/Content";
import Marketing from "./admin/Marketing";
import Settings from "./admin/Settings";
import VaultAdmin from "./admin/Vault";
import Inbox from "./admin/Inbox";

const TABS = [
  ["overview", "Overview", Overview], ["orders", "Orders", Orders], ["products", "Products", Products],
  ["content", "Site content", Content], ["marketing", "Marketing", Marketing], ["inbox", "Inbox", Inbox], ["vault", "Vault", VaultAdmin], ["settings", "Settings", Settings],
];

export default function Admin() {
  usePageMeta("Admin");
  const [user, setUser] = useState(undefined);
  useEffect(() => subscribeAuth(setUser), []);

  if (user === undefined) return <section className="section center muted">Loading…</section>;
  if (!user) return <Login />;

  const allowed = !isConfigured || BRAND.adminEmails.map((e) => e.toLowerCase()).includes((user.email || "").toLowerCase());
  if (!allowed)
    return (
      <section className="section center">
        <h2>Not authorised</h2>
        <p className="muted">{user.email} isn't an admin account.</p>
        <button className="btn" onClick={logoutAdmin}>Log out</button>
      </section>
    );
  return <Dashboard user={user} />;
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await loginAdmin(email.trim(), password);
    } catch {
      setErr("Wrong email or password.");
    }
    setBusy(false);
  };

  return (
    <section className="section narrow">
      <form className="card-box login" onSubmit={submit}>
        <h2>Artiqon admin</h2>
        {!isConfigured && <p className="demo-banner">Demo mode: any email/password works. Connect Firebase to go live.</p>}
        <label><span>Email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required={isConfigured} autoComplete="username" /></label>
        <label><span>Password</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required={isConfigured} autoComplete="current-password" /></label>
        {err && <p className="error-box" role="alert">{err}</p>}
        <button className="btn block" disabled={busy}>{busy ? "Signing in…" : "Log in"}</button>
      </form>
    </section>
  );
}

function Dashboard({ user }) {
  const [tab, setTab] = useState("overview");
  const Current = TABS.find((t) => t[0] === tab)[2];
  return (
    <section className="section admin">
      <div className="admin-top">
        <div>
          <h2>Hello, Astha</h2>
          <small className="muted">{user.email}{!isConfigured && " · demo mode"}</small>
        </div>
        <div className="tabs">
          {TABS.map(([id, label]) => <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>{label}</button>)}
          <button className="link" onClick={logoutAdmin}>Log out</button>
        </div>
      </div>
      <Current />
    </section>
  );
}
