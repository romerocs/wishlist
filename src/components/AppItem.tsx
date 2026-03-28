import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  role?: string;
  'aria-label'?: string;
}

export default function AppItem({ children, className, style, role, 'aria-label': ariaLabel }: Props) {
  return (
    <div className={`app-item${className ? ` ${className}` : ''}`} style={style} role={role} aria-label={ariaLabel}>
      {children}
    </div>
  );
}
