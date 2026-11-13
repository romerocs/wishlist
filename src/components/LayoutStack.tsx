'use client';

import type { ReactNode, CSSProperties } from 'react';
import { styled } from 'styled-components';

const LayoutStackStyle = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: var(--st-gap, var(--s0));
`;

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
    <LayoutStackStyle
      className={`l-stack${className ? ` ${className}` : ''}`}
      style={cssVars}
    >
      {children}
    </LayoutStackStyle>
  );
}
