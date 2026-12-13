import type { ListItemData, SortOptionValue } from '../components/types';

type Comparator = (a: ListItemData, b: ListItemData) => number;

const comparators: Record<SortOptionValue, Comparator> = {
  priority_low_high: (a, b) => Number(a.list_item_is_priority) - Number(b.list_item_is_priority),
  priority_high_low: (a, b) => Number(b.list_item_is_priority) - Number(a.list_item_is_priority),
  price_low_high: (a, b) => Number(a.list_item_price) - Number(b.list_item_price),
  price_high_low: (a, b) => Number(b.list_item_price) - Number(a.list_item_price),
};

export default comparators;