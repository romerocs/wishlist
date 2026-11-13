'use client';

import ActionItem from './ActionItem';
import SVGTrash from './SVGTrash';

interface Props {
  onClick?: () => void;
}

export default function ButtonDelete({ onClick }: Props) {
  return (
    <ActionItem>
      <button aria-label="Delete" onClick={onClick} className="delete">
        <SVGTrash />
      </button>
    </ActionItem>
  );
}
