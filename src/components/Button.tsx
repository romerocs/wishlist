'use client';

import type { ReactNode } from 'react';
import { styled, css } from 'styled-components';

const SharedButtonStyles = css`
  color: var(--gray-1);
  font-weight: 700;
  text-decoration: none;
  text-align: center;
  align-items: center;
  justify-content: center;
  gap: 8px;
  display: inline-flex;
  width: var(--btn-width, auto);
  padding: var(--s-1) var(--s0);
  background: linear-gradient(
    90deg,
    hsl(90deg 100% 44%) 0%,
    hsl(88deg 100% 44%) 21%,
    hsl(87deg 100% 44%) 30%,
    hsl(86deg 100% 44%) 39%,
    hsl(84deg 100% 44%) 46%,
    hsl(83deg 100% 44%) 54%,
    hsl(82deg 100% 44%) 61%,
    hsl(80deg 100% 44%) 69%,
    hsl(79deg 100% 44%) 79%,
    hsl(78deg 100% 44%) 100%
  );
  border-radius: var(--border-radius-2x);

  &:disabled {
    color: var(--color-disabled-text);
    background: var(--color-disabled-background);
  }
`

const ButtonStyle = styled.button`
  ${SharedButtonStyles}
`;

interface Props {
  children: ReactNode;
  style?: React.CSSProperties;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
}

export default function Button({ children, style, type = 'button', onClick }: Props) {
  return (
    <ButtonStyle onClick={onClick} style={style} type={type}>
      {children}
    </ButtonStyle>
  );
}

export { SharedButtonStyles };