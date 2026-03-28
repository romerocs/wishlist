import type { ReactNode } from 'react';

export function LayoutSidebarIsSidebar({ children }: { children: ReactNode }) {
  return <div className="is-sidebar">{children}</div>;
}

export function LayoutSidebarNotSidebar({ children }: { children: ReactNode }) {
  return <div className="not-sidebar">{children}</div>;
}
