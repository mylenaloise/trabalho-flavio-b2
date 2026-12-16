import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';

const getSql = () => {
  if (!process.env.DATABASE_URL) throw new Error('Banco de dados não configurado.');
  return neon(process.env.DATABASE_URL);
};
const secret = () => {
  if (!process.env.SESSION_SECRET) throw new Error('Configure SESSION_SECRET nas variáveis de ambiente.');
  return new TextEncoder().encode(process.env.SESSION_SECRET);
};
const cookieName = 'cf_session';
const cookieOptions = (maxAge) => `Path=/; HttpOnly; SameSite=Lax; ${process.env.NODE_ENV === 'production' ? 'Secure; ' : ''}Max-Age=${maxAge}`;
function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  const item = raw.split(';').map(v => v.trim()).find(v => v.startsWith(`${name}=`));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : null;
}
async function createSession(res, user) {
  const token = await new SignJWT({ sub: user.id, type: user.type })
    .setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('7d').sign(secret());
  res.setHeader('Set-Cookie', `${cookieName}=${encodeURIComponent(token)}; ${cookieOptions(7 * 24 * 60 * 60)}`);
}
async function currentUser(req, sql) {
  const token = readCookie(req, cookieName);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const rows = await sql`SELECT id, type, name, email, cpf, status, created_at FROM users WHERE id = ${payload.sub} LIMIT 1`;
    return rows[0] || null;
  } catch { return null; }
}
const cleanUser = (u) => ({ id: u.id, type: u.type, name: u.name, email: u.email, cpf: u.cpf, status: u.status, created: u.created_at });

export default async function handler(req, res) {
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  const path = (req.url || '/').split('?')[0].replace(/^\/api/, '') || '/';
  console.log('DIAGNÓSTICO:', req.method, req.url, 'PATH:', path);
  try {
    const sql = getSql();

    if (path === '/health' && req.method === 'GET') {
      await sql`SELECT NOW() AS current_time`;
      return res.status(200).json({ ok: true, database: true });
    }

    if (path === '/auth/register' && req.method === 'POST') {
      const { type, name, cpf, birthDate, email, phone, password, cnpj, pix, skills = [], notifications = false } = req.body || {};
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const normalizedCpf = String(cpf || '').replace(/\D/g, '');
      if (!['cliente', 'freelancer'].includes(type)) return res.status(400).json({ error: 'Escolha Cliente ou Freelancer.' });
      if (!name || !/^\d{11}$/.test(normalizedCpf) || !/^\S+@\S+\.\S+$/.test(normalizedEmail) || !birthDate || !phone || !password) return res.status(400).json({ error: 'Preencha corretamente todos os campos obrigatórios.' });
      if (String(password).length < 8) return res.status(400).json({ error: 'A senha deve ter pelo menos 8 caracteres.' });
      if (type === 'freelancer' && (!Array.isArray(skills) || !skills.length || !pix)) return res.status(400).json({ error: 'Freelancers precisam informar habilidades e dados de recebimento.' });
      const id = crypto.randomUUID();
      const passwordHash = await bcrypt.hash(password, 12);
      try {
        const rows = await sql`
          INSERT INTO users (id, type, name, email, cpf, password_hash, status, birth_date, phone, cnpj, notifications)
          VALUES (${id}, ${type}, ${name.trim()}, ${normalizedEmail}, ${normalizedCpf}, ${passwordHash}, 'ativo', ${birthDate}, ${phone}, ${cnpj || null}, ${!!notifications})
          RETURNING id, type, name, email, cpf, status, created_at`;
        const user = rows[0];
        if (type === 'freelancer') {
          await sql`INSERT INTO freelancer_profiles (user_id, skills, pix_key) VALUES (${id}, ${skills}, ${pix})`;
        }
        await createSession(res, user);
        return res.status(201).json({ user: cleanUser(user) });
      } catch (error) {
        if (error.code === '23505') return res.status(409).json({ error: 'CPF ou e-mail já cadastrado.' });
        throw error;
      }
    }

    if (path === '/auth/login' && req.method === 'POST') {
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      if (!email || !password) return res.status(400).json({ error: 'Informe e-mail e senha.' });
      const rows = await sql`SELECT id, type, name, email, cpf, password_hash, status, created_at FROM users WHERE email = ${email} LIMIT 1`;
      const user = rows[0];
      if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
      if (user.status !== 'ativo') return res.status(403).json({ error: 'Conta suspensa. Entre em contato com o suporte.' });
      await createSession(res, user);
      return res.status(200).json({ user: cleanUser(user) });
    }

    if (path === '/auth/me' && req.method === 'GET') {
      const user = await currentUser(req, sql);
      if (!user) return res.status(401).json({ error: 'Sessão não encontrada.' });
      return res.status(200).json({ user: cleanUser(user) });
    }

    if (path === '/auth/logout' && req.method === 'POST') {
      res.setHeader('Set-Cookie', `${cookieName}=; ${cookieOptions(0)}`);
      return res.status(200).json({ ok: true });
    }

    return res.status(404).json({ error: 'Rota não encontrada.' });
  } catch (error) {
    console.error('Erro na API:', error);
    return res.status(500).json({ error: error.message || 'Erro interno do servidor.' });
  }
}
