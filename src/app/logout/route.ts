import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const res = NextResponse.redirect(new URL('/', request.url), 302);
  res.cookies.delete('sbat');
  return res;
}
