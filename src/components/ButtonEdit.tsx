'use client';

import ActionItem from './ActionItem';
import SVGPencil from './SVGPencil';

interface Props {
  onClick?: () => void;
}

export default function ButtonEdit({ onClick }: Props) {
  return (
    <ActionItem>
      <button aria-label="Edit" onClick={onClick} className="edit">
        <SVGPencil />
      </button>
    </ActionItem>
  );
}
