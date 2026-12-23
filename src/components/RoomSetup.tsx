import { useState, type FormEvent } from 'react'
import { Home, UsersRound, ArrowRight, LoaderCircle, LogOut } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../state/AuthContext'
import { useRoom } from '../state/RoomContext'

export default function RoomSetup() {
  const [mode, setMode] = useState<'create' | 'join'>('create')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const { user, signOut } = useAuth(); const { refresh } = useRoom()
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('')
    const data = new FormData(e.currentTarget)
    try {
      if (!supabase || !user) throw new Error('Your session is unavailable. Please sign in again.')
      if (mode === 'create') {
        const { data: room, error: roomError } = await supabase.from('rooms').insert({ name: data.get('name'), address: data.get('address'), city: data.get('city'), state: data.get('state'), pin_code: data.get('pin'), capacity: Number(data.get('capacity') || 2), monthly_rent: Number(data.get('rent') || 0), created_by: user.id }).select().single()
        if (roomError) throw roomError
        const { error: memberError } = await supabase.from('room_members').insert({ room_id: room.id, user_id: user.id, role: 'admin', rent_contribution: Number(data.get('rent') || 0) })
        if (memberError) throw memberError
        await supabase.from('work_rotation_settings').insert({ room_id: room.id })
        const { error: inviteError } = await supabase.from('invitation_codes').insert({ room_id: room.id, created_by: user.id })
        if (inviteError) throw inviteError
      } else {
        const { error: joinError } = await supabase.rpc('join_room_by_code', { invite_code: data.get('code') })
        if (joinError) throw joinError
      }
      await refresh()
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save your room.') } finally { setBusy(false) }
  }
  return <main className="min-h-screen bg-[#f7f8fc] px-5 py-10"><div className="mx-auto max-w-2xl">
    <div className="mb-10 flex items-center justify-between"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-600 text-white"><Home size={21}/></span><div><p className="font-bold text-slate-900">RoomSync</p><p className="text-sm text-slate-500">One home, better organized.</p></div></div><button className="btn-quiet" onClick={() => void signOut()}><LogOut size={16}/> Sign out</button></div>
    <div className="card p-6 sm:p-9"><p className="text-sm font-semibold text-indigo-600">LET’S SET UP YOUR SPACE</p><h1 className="mt-2 text-3xl font-semibold text-slate-900">Your roommates, in sync.</h1><p className="mt-2 text-slate-500">Create a shared room or join one with an invitation code.</p>
      <div className="mt-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1"><button className={`rounded-lg py-2.5 text-sm font-semibold ${mode === 'create' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`} onClick={() => setMode('create')}><Home size={16} className="mr-2 inline"/>Create a room</button><button className={`rounded-lg py-2.5 text-sm font-semibold ${mode === 'join' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`} onClick={() => setMode('join')}><UsersRound size={16} className="mr-2 inline"/>Join a room</button></div>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        {mode === 'create' ? <><label className="text-sm font-medium text-slate-700 sm:col-span-2">Room name<input className="field mt-1.5" required name="name" placeholder="Maple House · Room 204"/></label><label className="text-sm font-medium text-slate-700 sm:col-span-2">Complete address<input className="field mt-1.5" required name="address" placeholder="Street address and area"/></label><label className="text-sm font-medium text-slate-700">City<input className="field mt-1.5" name="city"/></label><label className="text-sm font-medium text-slate-700">State<input className="field mt-1.5" name="state"/></label><label className="text-sm font-medium text-slate-700">PIN code<input className="field mt-1.5" name="pin" inputMode="numeric"/></label><label className="text-sm font-medium text-slate-700">Room capacity<input className="field mt-1.5" name="capacity" type="number" min="1" defaultValue="2"/></label><label className="text-sm font-medium text-slate-700 sm:col-span-2">Monthly rent (₹)<input className="field mt-1.5" name="rent" type="number" min="0" step="0.01" defaultValue="0"/></label></> : <label className="text-sm font-medium text-slate-700 sm:col-span-2">Invitation code<input className="field mt-1.5 uppercase tracking-widest" required name="code" placeholder="e.g. 8FA12BCD" autoCapitalize="characters"/></label>}
        {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700 sm:col-span-2">{error}</p>}{message && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700 sm:col-span-2">{message}</p>}
        <button className="btn-primary mt-2 sm:col-span-2" disabled={busy}>{busy ? <LoaderCircle size={17} className="animate-spin"/> : <>Continue <ArrowRight size={17}/></>}</button>
      </form>
    </div></div></main>
}
