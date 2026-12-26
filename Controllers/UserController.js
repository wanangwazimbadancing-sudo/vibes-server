import supabase from '../config/Supabase.js';

export async function getMe(req, res) {
  const { data, error } = await supabase
    .from('users').select('*').eq('id', req.user.id).single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}

export async function deleteMe(req, res) {
  const { error } = await supabase.auth.admin.deleteUser(req.user.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
  const { error: fileError } = await supabase.storage
  .from('avatars')
  .remove([`${req.user.id}/avatar`]);
if (fileError) return res.status(500).json({ error: fileError.message });
}