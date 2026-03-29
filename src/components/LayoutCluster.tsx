import type { ReactNode, CSSProperties } from 'react';
import { styled } from 'styled-components';

const LayoutClusterStyle = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: initial;
  align-items: center;
  gap: 1rem;
`;

interface Props {
  children: ReactNode;
  justify?: string;
  align?: string;
  gap?: string;
  padding?: string;
  className?: string;
  style?: CSSProperties;
}

export default function LayoutCluster({
  children,
  justify = 'flex-start',
  align = 'center',
  gap = 'var(--s0)',
  className,
  style,
}: Props) {
  const cssVars = {
    '--cl-justify': justify,
    '--cl-align': align,
    '--cl-gap': gap,
    ...style,
  } as CSSProperties;

  return (
    <LayoutClusterStyle
      className={`l-cluster${className ? ` ${className}` : ''}`}
      style={cssVars}
    >
      {children}
    </LayoutClusterStyle>
  );
}
