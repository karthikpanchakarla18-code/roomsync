import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Database, ExternalLink, ShieldCheck } from 'lucide-react'
import { isSupabaseConfigured } from './lib/supabase'
import { useAuth } from './state/AuthContext'
import { RoomProvider, useRoom } from './state/RoomContext'
import AuthScreen from './components/AuthScreen'
import RoomSetup from './components/RoomSetup'
import AppShell from './components/AppShell'
import Dashboard from './pages/Dashboard'
import WorkPage from './pages/WorkPage'
import ExpensesPage from './pages/ExpensesPage'
import WorkspacePage from './pages/WorkspacePage'
import RoomPage from './pages/RoomPage'
import SchedulePage from './pages/SchedulePage'
import SettingsPage from './pages/SettingsPage'
import PasswordReset from './components/PasswordReset'

function ConfigurationNotice() { return <main className="grid min-h-screen place-items-center bg-[#f6f7fb] p-5"><section className="card max-w-lg p-8 text-center sm:p-10"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><Database size={25}/></div><p className="mt-6 text-xs font-bold tracking-[.18em] text-indigo-600">ROOMSYNC SETUP</p><h1 className="mt-2 text-2xl font-semibold text-slate-900">Connect your Supabase project</h1><p className="mt-3 text-sm leading-6 text-slate-500">RoomSync is ready to connect, but database credentials are not configured. Copy <strong>.env.example</strong> to <strong>.env.local</strong>, add your Supabase project URL and anon key, then restart Vite.</p><div className="mt-6 flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-left"><ShieldCheck size={19} className="mt-0.5 shrink-0 text-emerald-600"/><p className="text-xs leading-5 text-slate-600">Only the public anon key belongs in frontend environment variables. Never expose a Supabase service-role key. Apply <strong>supabase/schema.sql</strong> to enable room-scoped database access.</p></div><a className="btn-primary mt-6" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">Open Supabase dashboard <ExternalLink size={15}/></a></section></main> }
function RoomGate() { const { room, loading } = useRoom(); if (loading) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading your room…</div>; return room ? <Routes><Route element={<AppShell/>}><Route index element={<Dashboard/>}/><Route path="room" element={<RoomPage/>}/><Route path="roommates" element={<WorkspacePage type="roommates"/>}/><Route path="work" element={<WorkPage/>}/><Route path="schedule" element={<SchedulePage/>}/><Route path="expenses" element={<ExpensesPage/>}/><Route path="shopping" element={<WorkspacePage type="shopping"/>}/><Route path="announcements" element={<WorkspacePage type="announcements"/>}/><Route path="maintenance" element={<WorkspacePage type="maintenance"/>}/><Route path="rules" element={<WorkspacePage type="rules"/>}/><Route path="notifications" element={<WorkspacePage type="notifications"/>}/><Route path="settings" element={<SettingsPage/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes> : <RoomSetup/> }
export default function App() { const { user, loading } = useAuth(); useEffect(() => { document.title = 'RoomSync — shared living, in sync' }, []); if (!isSupabaseConfigured) return <ConfigurationNotice/>; if (window.location.pathname === '/reset-password') return <PasswordReset/>; if (loading) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading RoomSync…</div>; return user ? <RoomProvider><RoomGate/></RoomProvider> : <AuthScreen/> }
