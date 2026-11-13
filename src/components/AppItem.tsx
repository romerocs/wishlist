'use client';

import type { ReactNode } from 'react';
import { styled } from 'styled-components';

const AppItemStyle = styled.div`
  --app-item-shadow-color: var(--gray-25);
  --app-item-border-color : var(--gray-25);
  --app-item-border-radius: 8px;
  --app-item-box-shadow: var(--box-shadow-medium);
  --app-item-inline-padding: var(--s8);

  color: var(--text-color);
  border: 1px solid var(--app-item-border-color);
  background-color: var(--app-item-background-color, var(--gray-3));
  border-radius: var(--app-item-border-radius);
  box-shadow: var(--app-item-box-shadow) transparent;
  transition: all 200ms linear;
`;

interface Props {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  role?: string;
  'aria-label'?: string;
}

export default function AppItem({ children, className, style, role, 'aria-label': ariaLabel }: Props) {
  return (
    <AppItemStyle className={`app-item${className ? ` ${className}` : ''}`} style={style} role={role} aria-label={ariaLabel}>
      {children}
    </AppItemStyle>
  );
}
