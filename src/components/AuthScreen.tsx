import { useState, type FormEvent } from 'react'
import { Home, ArrowRight, LoaderCircle, Mail, LockKeyhole, UserRound } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '')
    const password = String(form.get('password') ?? '')
    const fullName = String(form.get('fullName') ?? '')
    try {
      if (!supabase) throw new Error('Supabase is not configured.')
      if (mode === 'register') {
        const { error: authError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } })
        if (authError) throw authError
        setNotice('Account created. Check your email to verify your address, then sign in.')
      } else if (mode === 'reset') {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/reset-password` })
        if (authError) throw authError
        setNotice('Password reset instructions have been sent to your email.')
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) throw authError
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.') } finally { setBusy(false) }
  }
  return <main className="min-h-screen bg-[#f7f8fc] px-5 py-10 flex items-center justify-center">
    <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-[0_30px_90px_rgba(29,40,82,.12)] lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden min-h-[610px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#515fdb] via-[#5968e2] to-[#8490f4] p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border-[1px] border-white/15"/><div className="absolute -right-10 -top-6 h-52 w-52 rounded-full border border-white/15"/>
        <div className="relative flex items-center gap-3 text-lg font-bold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15"><Home size={21}/></span>RoomSync</div>
        <div className="relative max-w-md"><p className="mb-4 text-sm font-semibold uppercase tracking-[.2em] text-indigo-100">Shared living, in sync</p><h1 className="text-4xl font-semibold leading-tight">A happier home starts with a little more harmony.</h1><p className="mt-5 max-w-sm leading-7 text-indigo-100">Bring chores, expenses, notices, and the people you live with into one thoughtful space.</p></div>
        <p className="relative text-sm text-indigo-100">Made for the place you already call home.</p>
      </section>
      <section className="flex min-h-[610px] flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">
        <div className="mb-9 flex items-center gap-2 font-bold text-indigo-600 lg:hidden"><Home size={20}/> RoomSync</div>
        <div className="mb-8"><p className="text-sm font-semibold text-indigo-600">{mode === 'login' ? 'WELCOME BACK' : mode === 'register' ? 'GET STARTED' : 'ACCOUNT RECOVERY'}</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{mode === 'login' ? 'Sign in to RoomSync' : mode === 'register' ? 'Create your account' : 'Reset your password'}</h2><p className="mt-2 text-sm text-slate-500">{mode === 'login' ? 'Pick up right where your household left off.' : mode === 'register' ? 'Then create a room or join your roommates.' : 'We’ll email you a secure reset link.'}</p></div>
        <form className="space-y-4" onSubmit={submit}>
          {mode === 'register' && <label className="block text-sm font-medium text-slate-700">Full name<div className="relative mt-1.5"><UserRound className="absolute left-3 top-3 text-slate-400" size={17}/><input className="field pl-10" required name="fullName" placeholder="Alex Morgan" autoComplete="name"/></div></label>}
          <label className="block text-sm font-medium text-slate-700">Email address<div className="relative mt-1.5"><Mail className="absolute left-3 top-3 text-slate-400" size={17}/><input className="field pl-10" required type="email" name="email" placeholder="you@example.com" autoComplete="email"/></div></label>
          {mode !== 'reset' && <label className="block text-sm font-medium text-slate-700">Password<div className="relative mt-1.5"><LockKeyhole className="absolute left-3 top-3 text-slate-400" size={17}/><input className="field pl-10" required minLength={8} type="password" name="password" placeholder="At least 8 characters" autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/></div></label>}
          {mode === 'login' && <div className="flex justify-end"><button type="button" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800" onClick={() => { setMode('reset'); setError(''); setNotice('') }}>Forgot password?</button></div>}
          {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}{notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
          <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" size={18}/> : <>{mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Send reset link'} <ArrowRight size={17}/></>}</button>
        </form>
        <p className="mt-7 text-center text-sm text-slate-500">{mode === 'login' ? 'New to RoomSync?' : 'Already have an account?'} <button className="font-semibold text-indigo-600" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setNotice('') }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
      </section>
    </div>
  </main>
}
