import type { ReactNode, CSSProperties } from 'react';

interface Props {
  children: ReactNode;
  align?: string;
  gap?: string;
  customClass?: string;
}

export default function LayoutSidebar({ children, align, gap, customClass }: Props) {
  const style: Record<string, string> = {};
  if (align) style['--sb-align'] = align;
  if (gap) style['--sb-gap'] = gap;

  return (
    <div
      className={`l-sidebar${customClass ? ` ${customClass}` : ''}`}
      style={style as CSSProperties}
    >
      {children}
    </div>
  );
}
