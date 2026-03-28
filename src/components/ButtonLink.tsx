import type { ReactNode } from 'react';

interface Props {
  url?: string;
  children: ReactNode;
}

export default function ButtonLink({ url, children }: Props) {
  return (
    <a className="button" href={url}>
      {children}
    </a>
  );
}
