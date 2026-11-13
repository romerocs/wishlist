'use client';

import { useState } from 'react';
import { styled } from 'styled-components';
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

const DropdownWrapper = styled.div`
  position: relative;
  font-size: var(--s-1);
`;

const DropdownButton = styled(ActionItem)`
  &.-disabled {
    background-color: var(--color-disabled-background);
  }

  position: relative;
  padding-inline: 0;
  background-color: var(--white);

  button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--gap-action-inputs-column);
  }
`;

const DropdownPane = styled(AppItem)`
  position: absolute;
  z-index: 2;
  background-color: var(--white);
  width: 100%;
  margin-top: 4px;
  border-radius: var(--border-radius-button);
  border-color: var(--color-hollow-button-border);

  & > * {
    padding: 10px 8px;
    border-top: 1px solid var(--app-item-border-color);
  }

  & > *:first-child {
    border-top: none;
  }
`;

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
    <DropdownWrapper>
      <DropdownButton className={`priority-dropdown${disabled ? ' -disabled' : ''}`}>
        <button onClick={() => setIsOpen((v) => !v)} disabled={disabled}>
          {priority ? <PriorityLabel priority={priority} /> : <span>Set Priority</span>}
          {!disabled && <SVGChevron width="12px" />}
        </button>
      </DropdownButton>

      {isOpen && (
        <DropdownPane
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
        </DropdownPane>
      )}
    </DropdownWrapper>
  );
}
