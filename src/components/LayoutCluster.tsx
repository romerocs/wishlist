import type { ReactNode, CSSProperties } from 'react';

interface Props {
  children: ReactNode;
  justify?: string;
  align?: string;
  gap?: string;
  padding?: string;
  className?: string;
  style?: CSSProperties;
}

export default function LayoutCluster({
  children,
  justify = 'flex-start',
  align = 'center',
  gap = 'var(--s0)',
  className,
  style,
}: Props) {
  const cssVars = {
    '--cl-justify': justify,
    '--cl-align': align,
    '--cl-gap': gap,
    ...style,
  } as CSSProperties;

  return (
    <div
      className={`l-cluster${className ? ` ${className}` : ''}`}
      style={cssVars}
    >
      {children}
    </div>
  );
}
