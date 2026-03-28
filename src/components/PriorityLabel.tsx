import SVGPriorityArrow from './SVGPriorityArrow';

type Priority = 'high' | 'low';

interface Props {
  priority: Priority;
  onClick?: () => void;
  role?: string;
  'aria-checked'?: string;
}

export default function PriorityLabel({ priority, onClick, role, 'aria-checked': ariaChecked }: Props) {
  return (
    <div className="option" onClick={onClick} role={role} aria-checked={ariaChecked}>
      <SVGPriorityArrow priority={priority} />
      <span>{priority} Priority</span>
    </div>
  );
}
