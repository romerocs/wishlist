'use client';

import type { ReactNode, CSSProperties } from 'react';
import { styled } from 'styled-components';

const LayoutSidebarStyle = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--sb-gap, var(--s0));
  align-items: var(--sb-align, flex-start);
`;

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
    <LayoutSidebarStyle
      className={`l-sidebar${customClass ? ` ${customClass}` : ''}`}
      style={style as CSSProperties}
    >
      {children}
    </LayoutSidebarStyle>
  );
}
