import type { ListItemData, SortOptionValue } from '../components/types';

type Comparator = (a: ListItemData, b: ListItemData) => number;

const comparators: Record<SortOptionValue, Comparator> = {
  priority_low_high: (a, b) => Number(a.list_item_is_priority) - Number(b.list_item_is_priority),
  priority_high_low: (a, b) => Number(b.list_item_is_priority) - Number(a.list_item_is_priority),
  price_low_high: (a, b) => Number(a.list_item_price) - Number(b.list_item_price),
  price_high_low: (a, b) => Number(b.list_item_price) - Number(a.list_item_price),
  when_added_newest_oldest: (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  when_added_oldest_newest: (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
};

export default comparators;