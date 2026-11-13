'use client';

import { styled } from 'styled-components';
import SVGPriorityArrow from './SVGPriorityArrow';

type Priority = 'high' | 'low';

interface Props {
  priority: Priority;
  onClick?: () => void;
  role?: string;
  'aria-checked'?: boolean | 'mixed' | 'false' | 'true';
}

const OptionStyle = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  text-transform: capitalize;
`;

export default function PriorityLabel({ priority, onClick, role, 'aria-checked': ariaChecked }: Props) {
  return (
    <OptionStyle className="option" onClick={onClick} role={role} aria-checked={ariaChecked}>
      <SVGPriorityArrow priority={priority} />
      <span>{priority} Priority</span>
    </OptionStyle>
  );
}
