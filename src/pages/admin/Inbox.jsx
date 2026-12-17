import { useEffect, useState } from "react";
import { deleteMessage, subscribeMessages, updateMessage } from "../../lib/api";
import { fmtDate } from "../../lib/format";

export default function Inbox() {
  const [list, setList] = useState(null);
  useEffect(() => subscribeMessages(setList), []);

  if (list === null) return <p className="muted center">Loading…</p>;
  if (list.length === 0) return <p className="muted center">No messages or custom requests yet.</p>;

  return (
    <div className="orders">
      {list.map((m) => {
        const isPhone = /^[\d\s+()-]{8,}$/.test(m.contact);
        const digits = m.contact.replace(/\D/g, "").slice(-10);
        return (
          <div className={"order msg" + (m.read ? "" : " unread")} key={m.id}>
            <div className="order-detail" style={{ border: 0, display: "block", paddingTop: 18 }}>
              {m.kind === "custom" && <span className="pill butter" style={{ marginRight: 8 }}>Custom request</span>}
              <b>{m.name}</b> <span className="muted">· {m.contact} · {fmtDate(m.createdAt)}</span>
              <p style={{ margin: "10px 0 14px", whiteSpace: "pre-wrap" }}>{m.message}</p>
              <div className="oa">
                {isPhone ? (
                  <a className="btn small" target="_blank" rel="noreferrer" href={`https://wa.me/91${digits}`}>Reply on WhatsApp</a>
                ) : (
                  <a className="btn small" href={`mailto:${m.contact}`}>Reply by email</a>
                )}
                <button className="btn small ghost" onClick={() => updateMessage(m.id, { read: !m.read })}>{m.read ? "Mark unread" : "Mark read"}</button>
                <button className="btn small danger" onClick={() => window.confirm("Delete message?") && deleteMessage(m.id)}>Delete</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
