'use client';

import type { ReactNode, CSSProperties } from 'react';
import { styled } from 'styled-components';

const LayoutCenterStyle = styled.div<{ $maxWidth: string }>`
  --cr-max-width: var(--bp-64);

  box-sizing: content-box;
  margin-left: auto;
  margin-right: auto;
  max-width: ${props => props.$maxWidth};
  display: flex;
  flex-direction: column;
  padding-right: var(--cr-padding, 0);
  padding-left: var(--cr-padding, 0);
`;

interface Props {
  children: ReactNode;
  maxWidth?: string;
  padding?: string;
}

export default function LayoutCenter({ children, maxWidth = 'var(--bp-64)', padding }: Props) {
  return (
    <LayoutCenterStyle $maxWidth={maxWidth}>
      {children}
    </LayoutCenterStyle>
  );
}
