import type { ReactNode, CSSProperties } from 'react';
import { styled } from 'styled-components';

const LayoutCenterStyle = styled.div`
  --cr-max-width: var(--bp-64);

  box-sizing: content-box;
  margin-left: auto;
  margin-right: auto;
  max-width: var(--cr-max-width);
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

export default function LayoutCenter({ children, maxWidth, padding }: Props) {
  const style: Record<string, string> = {};
  if (maxWidth) style['--cr-max-width'] = maxWidth;
  if (padding) style['--cr-padding'] = padding;

  return (
    <LayoutCenterStyle className="l-center" style={style as CSSProperties}>
      {children}
    </LayoutCenterStyle>
  );
}
