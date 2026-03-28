import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  maxWidth?: string;
  padding?: string;
}

export default function LayoutCenter({ children, maxWidth, padding }: Props) {
  const style: React.CSSProperties = {};
  if (maxWidth) (style as Record<string, string>)['--cr-max-width'] = maxWidth;
  if (padding) (style as Record<string, string>)['--cr-padding'] = padding;

  return (
    <div className="l-center" style={style}>
      {children}
    </div>
  );
}
