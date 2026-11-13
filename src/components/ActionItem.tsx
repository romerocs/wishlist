'use client';

import type { ReactNode } from 'react';
import { styled } from 'styled-components';

const ActionItemStyle = styled.div`
  --action-item-inline-padding: var(--s-3);
  background-color: var(--white);
  border: 1px solid var(--color-hollow-button-border);
  border-radius: var(--border-radius-button);
  scale: 1;
  transition: all 200ms ease-in-out;
  height: 32px;
  display: flex;
  justify-content: center;
  align-items: center;

  & > * {
    padding-inline: var(--action-item-inline-padding);
    line-height: 1;
    width: 100%;
    color: inherit;
  }
`;

interface Props {
  children: ReactNode;
  className?: string;
}

export default function ActionItem({ children, className }: Props) {
  return (
    <ActionItemStyle className={`action-item${className ? ` ${className}` : ''}`}>
      {children}
    </ActionItemStyle>
  );
}
