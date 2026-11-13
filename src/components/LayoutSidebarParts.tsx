'use client';

import type { ReactNode } from 'react';
import { styled } from 'styled-components';

const IsSidebarStyle = styled.div`
  flex-grow: 1;
`;

const NotSidebarStyle = styled.div`
  flex-basis: 0;
  flex-grow: 999;
  min-width: 50%;
`;

export function LayoutSidebarIsSidebar({ children }: { children: ReactNode }) {
  return <IsSidebarStyle className="is-sidebar">{children}</IsSidebarStyle>;
}

export function LayoutSidebarNotSidebar({ children }: { children: ReactNode }) {
  return <NotSidebarStyle className="not-sidebar">{children}</NotSidebarStyle>;
}
