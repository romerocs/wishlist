'use client';

import Link from 'next/link';
import styled from 'styled-components';
import LayoutCluster from './LayoutCluster';
import AuthWidget from './AuthWidget';
import SVGLogo from './SVGLogo';

const Header = styled.header`
  padding: var(--s1) var(--gutter);
`;

const HomeLink = styled(Link)`
  display: block;
  line-height: 1;
`;

// TODO: ADD DARK/LIGHT MODE BTN
export default function TopBar() {
  return (
    <Header>
      <LayoutCluster justify="space-between">
        <HomeLink href="/" className="home-link">
          <SVGLogo />
        </HomeLink>
        <AuthWidget />
      </LayoutCluster>
    </Header>
  );
}
