'use client';

import type { ReactNode, CSSProperties } from 'react';
import { styled } from 'styled-components';


const LayoutClusterStyle = styled.div<{
  $justify: React.CSSProperties['justifyContent'],
  $align: React.CSSProperties['alignItems'],
  $gap: string
}>`
  display: flex;
  flex-wrap: wrap;
  justify-content: ${props => props.$justify};
  align-items: ${props => props.$align};
  gap: ${props => props.$gap};
`;

interface Props {
  children: ReactNode;
  justify?: string;
  align?: string;
  gap?: string;
}

export default function LayoutCluster({
  children,
  justify = 'flex-start',
  align = 'center',
  gap = 'var(--s0)',
}: Props) {

  return (
    <LayoutClusterStyle $justify={justify} $align={align} $gap={gap}
    >
      {children}
    </LayoutClusterStyle>
  );
}
