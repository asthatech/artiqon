import { useState } from "react";
import { addSubscriber } from "../lib/api";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState("");
  const [state, setState] = useState("idle");

  const submit = async (e) => {
    e.preventDefault();
    if (hp) return setState("done");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setState("bad");
    setState("busy");
    try {
      await addSubscriber(email);
      setState("done");
    } catch {
      setState("fail");
    }
  };

  if (state === "done") return <p className="news-msg">Thank you! You're on the list</p>;

  return (
    <form className="newsletter" onSubmit={submit} noValidate>
      <input type="email" placeholder="Your email for new drops & offers" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address" />
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} />
      <button className="btn small" disabled={state === "busy"}>{state === "busy" ? "…" : "Subscribe"}</button>
      {state === "bad" && <small className="news-err">Please enter a valid email.</small>}
      {state === "fail" && <small className="news-err">Couldn't subscribe. Try again.</small>}
    </form>
  );
}
