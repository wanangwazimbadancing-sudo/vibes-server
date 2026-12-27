import supabase from '../config/Supabase.js';

export async function getMe(req, res) {
  const { data, error } = await supabase
    .from('users').select('*').eq('id', req.user.id).single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}


export async function deleteMe(req, res) {
  const userId = req.user.id;

  // 1. remove videos
  const { data: videos, error: listError } = await supabase.storage
    .from('videos').list(userId, { limit: 1000 });
  if (listError) return res.status(500).json({ error: listError.message });

  if (videos.length) {
    const { error: removeError } = await supabase.storage
      .from('videos').remove(videos.map((v) => `${userId}/${v.name}`));
    if (removeError) return res.status(500).json({ error: removeError.message });
  }

  // 2. remove profile picture
  const { error: fileError } = await supabase.storage
    .from('avatars').remove([`${userId}/avatar`]);
  if (fileError) return res.status(500).json({ error: fileError.message });

  // 3. delete the account last
  const { error } = await supabase.auth.admin.deleteUser(userId);
  if (error) return res.status(500).json({ error: error.message });

  res.json({ ok: true });
}