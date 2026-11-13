import { cookies } from 'next/headers';

export async function POST(request: Request) {
  const body = await request.json();

  if (typeof body.access_token !== 'string' || !body.access_token) {
    return Response.json({ error: 'missing access_token' }, { status: 400 });
  }

  const maxAge = Number(body.expires_in) || 3600;
  const jar = await cookies();
  jar.set('sbat', body.access_token, {
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge,
  });

  return Response.json({ ok: true });
}
