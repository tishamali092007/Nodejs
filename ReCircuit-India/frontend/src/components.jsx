import React from "react";
import { Leaf, LayoutDashboard, CalendarDays, Wallet, Recycle, Users, LogOut, Menu, X, PlusCircle, ClipboardList, ShieldCheck, PackageCheck } from "lucide-react";
import { NavLink } from "react-router-dom";

export function Brand({small=false}) {
  return <div className="flex items-center gap-3"><div className="h-11 w-11 rounded-2xl bg-brand-dark text-white grid place-items-center"><Recycle size={23}/></div><div><div className="font-extrabold tracking-tight text-brand-dark text-lg leading-5">ReCircuit <span className="text-brand-green">India</span></div>{!small && <div className="text-[10px] uppercase tracking-[.2em] text-gray-400 mt-1">Circular future, cleaner India</div>}</div></div>;
}
export function StatCard({label,value,sub,icon:Icon}) {
  return <div className="panel p-5"><div className="flex justify-between items-start"><div><p className="text-sm muted">{label}</p><div className="text-3xl font-extrabold text-brand-dark mt-2">{value ?? "—"}</div><p className="text-xs muted mt-2">{sub}</p></div><div className="h-11 w-11 rounded-2xl bg-brand-mint text-brand-green grid place-items-center"><Icon size={21}/></div></div></div>;
}
export function Status({value}) {
  const v = String(value || "pending").toLowerCase().replaceAll("_"," ");
  const cls = ["completed","approved","picked up"].includes(v) ? "bg-green-100 text-green-800" : ["rejected","cancelled"].includes(v) ? "bg-red-100 text-red-700" : ["accepted","scheduled","on the way"].includes(v) ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-800";
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${cls}`}>{v}</span>;
}
const nav = {
  user: [["Overview","/dashboard",LayoutDashboard],["Book a pickup","/book",PlusCircle],["My pickups","/pickups",CalendarDays],["My wallet","/wallet",Wallet]],
  provider: [["Overview","/dashboard",LayoutDashboard],["Available pickups","/available",ClipboardList],["My jobs","/pickups",CalendarDays],["My profile","/profile",Users]],
  admin: [["Overview","/dashboard",LayoutDashboard],["All pickups","/pickups",CalendarDays],["Providers","/providers",ShieldCheck],["Categories","/categories",PackageCheck]]
};
export function Shell({user,children,onLogout}) {
  const [open,setOpen] = React.useState(false);
  const role = user?.role || "user";
  const items = nav[role] || nav.user;
  return <div className="min-h-screen bg-brand-cream md:flex">
    <aside className={`fixed z-30 inset-y-0 left-0 w-72 bg-white border-r border-gray-100 p-6 transition-transform md:translate-x-0 ${open?"translate-x-0":"-translate-x-full"}`}>
      <div className="flex items-center justify-between"><Brand/><button className="md:hidden" onClick={()=>setOpen(false)}><X/></button></div>
      <div className="mt-10 rounded-2xl bg-brand-mint p-4"><div className="text-xs uppercase tracking-widest text-brand-green font-bold">{role} workspace</div><div className="font-bold mt-1 text-brand-dark truncate">{user?.name || "Welcome back"}</div><div className="text-xs muted truncate mt-1">{user?.email}</div></div>
      <div className="mt-8 text-[10px] font-bold tracking-[.2em] text-gray-400 uppercase mb-3">Workspace</div>
      <nav className="space-y-1">{items.map(([label,path,Icon])=><NavLink key={path} to={path} end={path==="/dashboard"} onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold ${isActive?"bg-brand-dark text-white":"text-gray-600 hover:bg-gray-50"}`}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="absolute bottom-6 left-6 right-6"><div className="rounded-2xl bg-brand-dark text-white p-4"><Leaf size={20}/><p className="font-bold mt-3">Small actions. Big impact.</p><p className="text-xs text-green-100 mt-1">Give your old electronics a responsible new journey.</p></div><button onClick={onLogout} className="mt-4 w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-500 hover:text-red-600"><LogOut size={17}/> Sign out</button></div>
    </aside>
    {open && <button aria-label="Close menu" onClick={()=>setOpen(false)} className="fixed inset-0 bg-black/30 z-20 md:hidden"/>}
    <main className="min-h-screen flex-1 md:ml-72"><header className="h-20 bg-white/80 backdrop-blur border-b border-gray-100 flex items-center justify-between px-5 md:px-10 sticky top-0 z-10"><button className="md:hidden" onClick={()=>setOpen(true)}><Menu/></button><div className="hidden md:block"><p className="text-sm muted">ReCircuit India / Workspace</p><p className="font-bold text-brand-dark">Good to see you, {user?.name?.split(" ")[0] || "there"}.</p></div><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-full bg-brand-mint text-brand-dark font-bold grid place-items-center">{(user?.name||"R").slice(0,1).toUpperCase()}</div><div className="hidden sm:block"><p className="text-sm font-bold">{user?.name || "Account"}</p><p className="text-xs muted capitalize">{role}</p></div></div></header><div className="p-5 md:p-10 max-w-[1500px] mx-auto">{children}</div></main>
  </div>;
}
export function PageTitle({eyebrow,title,description,action}) {
 return <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8"><div><p className="text-xs uppercase tracking-[.2em] text-brand-green font-extrabold">{eyebrow}</p><h1 className="text-3xl md:text-4xl font-extrabold text-brand-dark tracking-tight mt-2">{title}</h1><p className="muted mt-2">{description}</p></div>{action}</div>;
}
export function Loading(){return <div className="panel p-10 text-center muted">Loading your ReCircuit workspace…</div>}
export function Empty({title="Nothing here yet",detail="When there is activity, it will appear here."}){return <div className="panel p-10 text-center"><div className="mx-auto h-14 w-14 rounded-2xl bg-brand-mint text-brand-green grid place-items-center"><Recycle/></div><h3 className="font-bold text-brand-dark mt-4">{title}</h3><p className="muted text-sm mt-1">{detail}</p></div>}
