import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export default function Button({ children, onClick, style }: Props) {
  return (
    <button className="button" onClick={onClick} style={style}>
      {children}
    </button>
  );
}
