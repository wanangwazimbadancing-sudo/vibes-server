import supabase from '../config/Supabase.js';

export async function getMe(req, res) {
  const { data, error } = await supabase
    .from('users').select('*').eq('id', req.user.id).single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}