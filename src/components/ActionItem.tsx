import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
}

export default function ActionItem({ children, className }: Props) {
  return <div className={`action-item${className ? ` ${className}` : ''}`}>{children}</div>;
}
