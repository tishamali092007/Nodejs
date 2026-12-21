import React from "react";
import { api, unwrap, getError } from "./api";

export function Timeline({ p }) {
  if (p.status === "cancelled") return null;
  const done = p.status === "completed" ? 4 : p.status === "picked_up" ? 3 : p.onTheWayAt ? 2 : p.status === "accepted" ? 1 : 0;
  return <div className="timeline">{["Booked", "Accepted", "On the way", "Collected", "Done"].map((s, i) => <span key={s} title={s} className={i < done ? "on" : i === done ? "on now" : ""}>{s}</span>)}</div>;
}

export function Withdraw() {
  const [amount, setAmount] = React.useState(""), [upi, setUpi] = React.useState(""), [msg, setMsg] = React.useState("");
  async function send(e) {
    e.preventDefault();
    try { await api.post("/wallet/withdraw", { amount, upi }); window.location.reload(); } catch (err) { setMsg(getError(err)); }
  }
  return <form className="surface inline-form" onSubmit={send}>
    <input className="field" type="number" min="10" placeholder="Amount (₹)" value={amount} onChange={e => setAmount(e.target.value)} required />
    <input className="field" placeholder="UPI ID, e.g. name@bank" value={upi} onChange={e => setUpi(e.target.value)} required />
    <button className="btn primary">Request withdrawal</button>{msg && <p>{msg}</p>}
  </form>;
}

export function Payouts() {
  const [rows, setRows] = React.useState([]), [error, setError] = React.useState("");
  const load = () => api.get("/wallet/admin").then(r => setRows(unwrap(r))).catch(e => setError(getError(e)));
  React.useEffect(() => { load(); }, []);
  const set = (id, status) => api.patch(`/wallet/admin/${id}`, { status }).then(load).catch(e => setError(getError(e)));
  return <><h1>Payout requests</h1>{error && <p>{error}</p>}
    {!rows.length && <p>No pending requests.</p>}
    {rows.map(t => <div className="surface inline-form" key={t._id}>
      <b>{t.user?.name}: ₹{t.amount}</b><span>{t.description}</span>
      <button className="btn primary" onClick={() => set(t._id, "completed")}>Mark paid</button>
      <button className="btn secondary" onClick={() => set(t._id, "failed")}>Reject and refund</button>
    </div>)}</>;
}

export function Deliver() {
  const [list, setList] = React.useState([]), [id, setId] = React.useState(""), [msg, setMsg] = React.useState("");
  React.useEffect(() => { api.get("/pickups/recyclers").then(r => setList(unwrap(r))).catch(() => {}); }, []);
  async function send() {
    try { const r = await api.post("/pickups/deliver", { recyclerId: id }); setMsg(`Delivered in batch ${unwrap(r).batchNumber}`); }
    catch (e) { setMsg(getError(e)); }
  }
  return <div className="surface inline-form">
    <select className="field" value={id} onChange={e => setId(e.target.value)}>
      <option value="">Deliver completed pickups to…</option>
      {list.map(r => <option key={r._id} value={r._id}>{r.businessName} · {r.city}</option>)}
    </select>
    <button className="btn primary" disabled={!id} onClick={send}>Deliver to recycler</button>{msg && <p>{msg}</p>}
  </div>;
}

const val = (e) => Object.fromEntries(new FormData(e.target));
function useData(url) {
  const [data, setData] = React.useState(null), [msg, setMsg] = React.useState("");
  const load = () => api.get(url).then(r => setData(unwrap(r))).catch(e => setMsg(getError(e)));
  React.useEffect(() => { load(); }, []);
  const run = (p) => p.then(() => { setMsg("Saved."); load(); }).catch(e => setMsg(getError(e)));
  return { data, msg, run };
}
export function Reset() {
  const token = new URLSearchParams(window.location.search).get("token");
  const [msg, setMsg] = React.useState("");
  async function send(e) {
    e.preventDefault();
    try { setMsg(unwrap(await api.post(token ? "/auth/reset-password" : "/auth/forgot-password", { ...val(e), token }))); }
    catch (err) { setMsg(getError(err)); }
  }
  return <div className="reset-page"><form className="surface reset-card" onSubmit={send}>
    <h2>{token ? "Set a new password" : "Forgot password"}</h2>
    {token ? <input className="field" name="password" type="password" minLength="8" placeholder="New password" required />
      : <input className="field" name="email" type="email" placeholder="Your email" required />}
    <button className="btn primary">{token ? "Update password" : "Send reset link"}</button>
    {msg && <p>{msg}</p>}<a href="/login">Back to login</a></form></div>;
}
export function Account() {
  const { data, msg, run } = useData("/account");
  if (!data) return <p>{msg}</p>;
  const save = (body) => run(api.put("/account", body));
  return <div className="surface panel-pad">
    <h2>Account type</h2>
    <select className="field" value={data.accountType} onChange={e => save({ accountType: e.target.value })}>
      <option value="individual">Individual</option><option value="society">Housing society</option><option value="bulk">Bulk consumer</option>
    </select>
    <h2>Saved addresses</h2>
    {data.addresses.map((a, i) => <p key={a._id}><b>{a.label}</b>: {a.pickupAddress}, {a.city} {a.pincode} <button onClick={() => save({ addresses: data.addresses.filter((_, j) => j !== i) })}>Remove</button></p>)}
    <form className="inline-form" onSubmit={e => { e.preventDefault(); save({ addresses: [...data.addresses, val(e)] }); e.target.reset(); }}>
      {[["label", "Label"], ["pickupAddress", "Address"], ["city", "City"], ["state", "State"], ["pincode", "PIN code"]].map(([n, p]) => <input key={n} className="field" name={n} placeholder={p} required />)}
      <button className="btn primary">Add address</button>
    </form>{msg && <p>{msg}</p>}
  </div>;
}
export function SavedAddress({ onPick }) {
  const { data } = useData("/account");
  if (!data?.addresses.length) return null;
  return <select className="field" defaultValue="" onChange={e => { const { _id, label, ...a } = data.addresses[e.target.value]; onPick(a); }}>
    <option value="" disabled>Use a saved address…</option>{data.addresses.map((a, i) => <option key={a._id} value={i}>{a.label}</option>)}</select>;
}
export function Disputes({ admin }) {
  const { data, msg, run } = useData("/disputes");
  const pickups = useData(admin ? "/disputes" : "/pickups/my").data;
  return <><h1>Disputes</h1>
    {!admin && <form className="surface inline-form" onSubmit={e => { e.preventDefault(); run(api.post("/disputes", val(e))); e.target.reset(); }}>
      <select className="field" name="pickup" required>{(pickups || []).map(p => <option key={p._id} value={p._id}>{p.categoryName} · {p._id.slice(-6)}</option>)}</select>
      <input className="field" name="message" placeholder="What went wrong?" maxLength="500" required /><button className="btn primary">Raise dispute</button></form>}
    {msg && <p>{msg}</p>}
    {(data || []).map(d => <div className="surface panel-pad" key={d._id}><b>{d.user?.name} · {d.pickup?.categoryName} · {d.status}</b><p>{d.message}</p>{d.reply && <p>Reply: {d.reply}</p>}
      {admin && d.status === "open" && <form className="inline-form" onSubmit={e => { e.preventDefault(); run(api.patch(`/disputes/${d._id}`, val(e))); }}><input className="field" name="reply" placeholder="Reply" required /><button className="btn primary">Resolve</button></form>}</div>)}
  </>;
}
export function Analytics() {
  const { data } = useData("/analytics");
  const max = Math.max(1, ...(data || []).map(r => r.kg));
  return <div className="surface panel-pad"><h2>Collected by category (kg)</h2>{!data?.length && <p>No completed pickups yet.</p>}
    {(data || []).map(r => <div className="bar-row" key={r._id}><span>{r._id}</span><i style={{ width: `${r.kg / max * 60}%` }} /><b>{r.kg.toFixed(1)}</b></div>)}</div>;
}
