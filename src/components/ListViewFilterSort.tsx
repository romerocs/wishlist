import { styled } from 'styled-components';
import { sortOptions, filterOptions } from '../utilities/vars';
import LayoutCluster from './LayoutCluster';
import LayoutStack from './LayoutStack';

interface Props {
  onSort: (value: string) => void;
  onFilter: (value: string) => void;
}

const FilterSortCluster = styled(LayoutCluster)`
  --padding-block: 6px;
  --padding-inline: 16px;

  label {
    text-transform: uppercase;
    font-weight: 700;
    font-size: var(--s-3);
    padding-left: 8px;
  }
`;

const SelectWrapper = styled.div`
  position: relative;
  border: 1px solid var(--color-hollow-button-border);
  border-radius: var(--border-radius-button);
  cursor: pointer;

  select {
    padding: var(--padding-block, 6px) var(--padding-inline, 16px);
    padding-right: calc(var(--padding-inline, 16px) * 2.5);
    position: relative;
    z-index: 1;
  }

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    right: var(--padding-inline, 16px);
    translate: 0 -50%;
    width: 14px;
    height: 14px;
    background-image: var(--icon-chevron-down);
    background-size: contain;
    background-repeat: no-repeat;
  }
`;

export default function ListViewFilterSort({ onSort, onFilter }: Props) {
  return (
    <FilterSortCluster className="list-view-filter-sort">
      <LayoutStack className="list-view__filter" gap="4px">
        <label htmlFor="list-sort">Sort</label>
        <SelectWrapper className="select">
          <select
            name="list-sort"
            id="list-sort"
            onChange={(e) => onSort(e.target.value)}
          >
            {Object.keys(sortOptions).map((key) => (
              <option key={key} value={key}>
                {sortOptions[key as keyof typeof sortOptions].label}
              </option>
            ))}
          </select>
        </SelectWrapper>
      </LayoutStack>

      <LayoutStack className="list-view__sort" gap="4px">
        <label htmlFor="list-filter">Filter</label>
        <SelectWrapper className="select">
          <select
            name="list-filter"
            id="list-filter"
            onChange={(e) => onFilter(e.target.value)}
          >
            {Object.keys(filterOptions).map((key) => {
              const opt = filterOptions[key as keyof typeof filterOptions];
              return (
                <option key={key} value={key} defaultValue={opt.selected ? key : undefined}>
                  {opt.label}
                </option>
              );
            })}
          </select>
        </SelectWrapper>
      </LayoutStack>
    </FilterSortCluster>
  );
}
