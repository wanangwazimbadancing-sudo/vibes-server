import supabase from '../config/Supabase.js';

export default async function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Not logged in' });

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error) return res.status(401).json({ error: 'Invalid token' });

  const { aal } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'));
const has2fa = user.factors?.some((f) => f.status === 'verified');
if (has2fa && aal !== 'aal2') {
  return res.status(403).json({ error: '2FA code required' });
}

  req.user = user;
  next();
}