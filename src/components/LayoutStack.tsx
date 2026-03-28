import type { ReactNode, CSSProperties } from 'react';

interface Props {
  children: ReactNode;
  gap?: string;
  className?: string;
  style?: CSSProperties;
}

export default function LayoutStack({
  children,
  gap = 'var(--vertical-rhythm)',
  className,
  style,
}: Props) {
  const cssVars = {
    '--st-gap': gap,
    ...style,
  } as CSSProperties;

  return (
    <div
      className={`l-stack${className ? ` ${className}` : ''}`}
      style={cssVars}
    >
      {children}
    </div>
  );
}
