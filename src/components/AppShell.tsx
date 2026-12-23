import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Bell, CalendarDays, CheckSquare, ChevronDown, CircleDollarSign, ClipboardList, Home, House, LogOut, Menu, MessageSquareText, Settings, ShieldCheck, ShoppingBasket, UsersRound, Wrench, X } from 'lucide-react'
import { useAuth } from '../state/AuthContext'
import { useRoom } from '../state/RoomContext'
import { supabase } from '../lib/supabase'

const nav = [
  { to: '/', label: 'Dashboard', icon: Home, section: 'OVERVIEW' },
  { to: '/room', label: 'Room details', icon: House, section: 'YOUR HOUSEHOLD' },
  { to: '/roommates', label: 'Roommates', icon: UsersRound },
  { to: '/work', label: 'Work allotment', icon: CheckSquare },
  { to: '/schedule', label: 'Weekly schedule', icon: CalendarDays },
  { to: '/expenses', label: 'Expenses', icon: CircleDollarSign },
  { to: '/shopping', label: 'Shopping list', icon: ShoppingBasket, section: 'SHARED SPACE' },
  { to: '/announcements', label: 'Announcements', icon: MessageSquareText },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench },
  { to: '/rules', label: 'Room rules', icon: ClipboardList },
  { to: '/notifications', label: 'Notifications', icon: Bell, section: 'PERSONAL' },
  { to: '/settings', label: 'Settings', icon: Settings },
]
export default function AppShell() {
  const [open, setOpen] = useState(false); const location = useLocation(); const { user, signOut } = useAuth(); const { room, membership } = useRoom()
  const page = nav.find(n => n.to === location.pathname)?.label ?? 'Dashboard'
  const name = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Roommate'
  const [unread, setUnread] = useState(0)
  useEffect(() => {
    if (!supabase || !user) return
    const refresh = async () => { const { count } = await supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', user.id).is('read_at', null); setUnread(count ?? 0) }
    void refresh()
    const channel = supabase.channel(`unread-${user.id}`).on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => void refresh()).subscribe()
    return () => { void supabase?.removeChannel(channel) }
  }, [user])
  return <div className="min-h-screen bg-[#f6f7fb] text-slate-800">
    {open && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-slate-900/35 lg:hidden" onClick={() => setOpen(false)}/>}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-slate-100 bg-white px-4 py-5 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between px-2"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white"><Home size={20}/></span><div><p className="font-bold tracking-tight text-slate-900">RoomSync</p><p className="text-[11px] text-slate-400">SHARED LIVING, IN SYNC</p></div></div><button className="lg:hidden" onClick={() => setOpen(false)}><X size={19}/></button></div>
      <div className="mt-8 rounded-xl bg-indigo-50/80 p-3"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-indigo-600"><House size={16}/></span><div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-800">{room?.name ?? 'Your room'}</p><p className="text-[11px] text-slate-500">{membership?.role === 'admin' ? 'Administrator' : 'Room member'}</p></div><ChevronDown className="ml-auto text-slate-400" size={15}/></div></div>
      <nav className="scrollbar-none mt-6 flex-1 space-y-1 overflow-y-auto">{nav.map(item => <div key={item.to}>{item.section && <p className="mb-2 mt-5 px-3 text-[10px] font-bold tracking-[.14em] text-slate-400">{item.section}</p>}<NavLink end={item.to === '/'} to={item.to} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}><item.icon size={17}/>{item.label}{item.to === '/notifications' && unread > 0 && <span className="ml-auto rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] text-white">{unread}</span>}</NavLink></div>)}</nav>
      <div className="mt-4 rounded-xl border border-slate-100 p-3"><div className="flex items-center gap-2.5"><div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{name.slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-800">{name}</p><p className="truncate text-[11px] text-slate-400">{user?.email}</p></div><button title="Sign out" onClick={() => void signOut()} className="text-slate-400 hover:text-rose-600"><LogOut size={16}/></button></div></div>
    </aside>
    <div className="min-h-screen lg:pl-[260px]"><header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-100 bg-white/90 px-5 backdrop-blur-md sm:px-8"><div className="flex items-center gap-3"><button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)}><Menu size={20}/></button><div><p className="text-xs text-slate-400">Room workspace <span className="mx-1">/</span> <span className="text-slate-500">{page}</span></p><h1 className="text-lg font-semibold text-slate-900">{page}</h1></div></div><div className="flex items-center gap-3"><div className="hidden items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 sm:flex"><ShieldCheck size={14}/> Private room</div><span className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{name.slice(0,1).toUpperCase()}</span></div></header>
      <main className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9"><Outlet/></main>
    </div>
  </div>
}
