import supabase from '../config/Supabase.js';

export async function getMe(req, res) {
  const { data, error } = await supabase
    .from('users').select('*').eq('id', req.user.id).single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}


export async function deleteMe(req, res) {
  const userId = req.user.id;

  // remove chat pictures
  const chatImagePaths = [];
  let chatOffset = 0;
  while (true) {
    const { data: chatFiles, error: chatListError } = await supabase.storage
      .from('chat-images')
      .list(userId, { limit: 1000, offset: chatOffset });
    if (chatListError) {
      return res.status(500).json({ error: chatListError.message });
    }

    chatImagePaths.push(...chatFiles.map((file) => `${userId}/${file.name}`));
    if (chatFiles.length < 1000) break;
    chatOffset += chatFiles.length;
  }

  for (let index = 0; index < chatImagePaths.length; index += 1000) {
    const { error: chatRemoveError } = await supabase.storage
      .from('chat-images')
      .remove(chatImagePaths.slice(index, index + 1000));
    if (chatRemoveError) {
      return res.status(500).json({ error: chatRemoveError.message });
    }
  }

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