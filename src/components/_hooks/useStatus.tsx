import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

type statusType = 'idle' | 'loading' | 'success' | 'error';

export default function useStatus(): [statusType, Dispatch<SetStateAction<statusType>>] {
  const [status, setStatus] = useState<statusType>('idle');

  return [status, setStatus];
}

export type { statusType };