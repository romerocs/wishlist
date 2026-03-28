import { useState } from 'react';
import { useAppStore, type PriorityValue } from './store';
import PriorityLabel from './PriorityLabel';
import AppItem from './AppItem';
import ActionItem from './ActionItem';
import SVGChevron from './SVGChevron';

type DropdownType = 'item' | 'form';

interface Props {
  type: DropdownType;
  index: number;
  disabled?: boolean;
  priority?: PriorityValue;
  onPriorityChange?: (priority: PriorityValue) => void;
}

export default function PriorityDropdown({
  type,
  index,
  disabled = false,
  priority,
  onPriorityChange,
}: Props) {
  const { dispatch } = useAppStore();
  const [isOpen, setIsOpen] = useState(false);

  function setPriority(value: PriorityValue) {
    setIsOpen(false);
    onPriorityChange?.(value);
    dispatch({
      type: 'SET_PRIORITY_CHANGE',
      payload: { index, value, type },
    });
  }

  return (
    <div className="priority-dropdown-wrapper">
      <ActionItem className={`priority-dropdown${disabled ? ' -disabled' : ''}`}>
        <button onClick={() => setIsOpen((v) => !v)} disabled={disabled}>
          {priority ? <PriorityLabel priority={priority} /> : <span>Set Priority</span>}
          {!disabled && <SVGChevron width="12px" />}
        </button>
      </ActionItem>

      {isOpen && (
        <AppItem
          role="radiogroup"
          aria-label="Priorities"
          className="priority-dropdown-pane"
        >
          <PriorityLabel
            role="radio"
            aria-checked="false"
            priority="high"
            onClick={() => setPriority('high')}
          />
          <PriorityLabel
            role="radio"
            priority="low"
            onClick={() => setPriority('low')}
          />
        </AppItem>
      )}
    </div>
  );
}
