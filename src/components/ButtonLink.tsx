'use client';

import type { ReactNode } from 'react';
import { styled } from 'styled-components';
import { SharedButtonStyles } from './Button';

const ButtonLinkStyle = styled.a`
  ${SharedButtonStyles}
`
interface Props {
  href?: string;
  children: ReactNode;
  openInNewWindow?: boolean,
  style?: React.CSSProperties;
}

export default function ButtonLink({ href, children, openInNewWindow = false, style }: Props) {
  return (
    <ButtonLinkStyle href={href} rel={openInNewWindow ? 'noopener noreferrer' : undefined} target={openInNewWindow ? '_blank' : '_self'} style={style}>
      {children}
    </ButtonLinkStyle>
  );
}
