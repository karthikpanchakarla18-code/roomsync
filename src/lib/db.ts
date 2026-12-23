import { supabase } from './supabase'

export async function insertRoomActivity(roomId: string, title: string, body: string, kind: string) {
  if (!supabase) return
  const { data: members, error: memberError } = await supabase.from('room_members').select('user_id').eq('room_id', roomId).eq('is_active', true)
  if (memberError) throw memberError
  const rows = (members ?? []).map(member => ({ room_id: roomId, user_id: member.user_id, title, body, kind }))
  if (rows.length === 0) return
  const { error } = await supabase.from('notifications').insert(rows)
  if (error) throw error
}
