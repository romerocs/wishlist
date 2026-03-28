import { sortOptions, filterOptions } from '../utilities/vars';
import LayoutCluster from './LayoutCluster';
import LayoutStack from './LayoutStack';

interface Props {
  onSort: (value: string) => void;
  onFilter: (value: string) => void;
}

export default function ListViewFilterSort({ onSort, onFilter }: Props) {
  return (
    <LayoutCluster className="list-view-filter-sort">
      <LayoutStack className="list-view__filter" gap="4px">
        <label htmlFor="list-sort">Sort</label>
        <div className="select">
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
        </div>
      </LayoutStack>

      <LayoutStack className="list-view__sort" gap="4px">
        <label htmlFor="list-filter">Filter</label>
        <div className="select">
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
        </div>
      </LayoutStack>
    </LayoutCluster>
  );
}
