
import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

export default function useStatusBarMessage(): [string | undefined, Dispatch<SetStateAction<string | undefined>>] {
  const [statusBarMessage, setStatusBarMessage] = useState<string | undefined>('');

  return [statusBarMessage, setStatusBarMessage];
}