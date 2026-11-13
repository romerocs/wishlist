'use client';

import { useEffect, useRef } from 'react';
import AuthWidget from '@/components/AuthWidget';

// Reads the OAuth tokens from the URL hash and hands them to the server to set the sbat cookie.
export default function SetLoginState() {
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    async function setLoginState() {
      const hashParameters = new Map(
        window.location.hash
          .substring(1)
          .split('&')
          .map((kv) => kv.split('=') as [string, string]),
      );

      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          access_token: hashParameters.get('access_token'),
          expires_in: hashParameters.get('expires_in'),
          refresh_token: hashParameters.get('refresh_token'),
        }),
      });

      if (res.ok) window.location.href = '/';
    }

    setLoginState();
  }, []);

  return <AuthWidget />;
}
