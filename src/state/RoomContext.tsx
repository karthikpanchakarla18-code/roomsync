import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase, type DatabaseRow } from '../lib/supabase'
import { useAuth } from './AuthContext'

type RoomState = { room: DatabaseRow | null; membership: DatabaseRow | null; members: DatabaseRow[]; loading: boolean; refresh: () => Promise<void> }
const Context = createContext<RoomState>({ room: null, membership: null, members: [], loading: true, refresh: async () => {} })
export function RoomProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [room, setRoom] = useState<DatabaseRow | null>(null)
  const [membership, setMembership] = useState<DatabaseRow | null>(null)
  const [members, setMembers] = useState<DatabaseRow[]>([])
  const [loading, setLoading] = useState(true)
  const refresh = async () => {
    if (!supabase || !user) { setRoom(null); setMembership(null); setMembers([]); setLoading(false); return }
    setLoading(true)
    const { data: member } = await supabase.from('room_members').select('*').eq('user_id', user.id).eq('is_active', true).limit(1).maybeSingle()
    setMembership(member)
    if (!member) { setRoom(null); setMembers([]); setLoading(false); return }
    const [{ data: roomData }, { data: membersData }] = await Promise.all([
      supabase.from('rooms').select('*').eq('id', member.room_id).maybeSingle(),
      supabase.from('room_members').select('*, users(*, roommate_profiles(*))').eq('room_id', member.room_id).eq('is_active', true),
    ])
    setRoom(roomData); setMembers(membersData ?? []); setLoading(false)
  }
  useEffect(() => { void refresh() }, [user?.id])
  return <Context.Provider value={{ room, membership, members, loading, refresh }}>{children}</Context.Provider>
}
export const useRoom = () => useContext(Context)
