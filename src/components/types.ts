interface ListItemData {
  created_at: string;
  id: number;
  list_id: number;
  list_item_name: string;
  list_item_description?: string | undefined;
  list_item_url?: string | null;
  list_item_price?: number | undefined;
  list_item_is_priority: boolean;
  list_item_is_purchased: boolean;
}

type SortOptionValue = 'priority_high_low' | 'priority_low_high' | 'price_high_low' | 'price_low_high' | 'when_added_newest_oldest' | 'when_added_oldest_newest';
type SortOptionLabel = 'Priority: High to Low' | 'Priority: Low to High' | 'Price: High to Low' | 'Price: Low to High' | 'When Added: Newest to Oldest' | 'When Added: Oldest to Newest';
interface SortOptions {
  value: SortOptionValue;
  label: SortOptionLabel;
}

type FilterOptionValue = 'notpurchased' | 'purchased';
type FilterOptionLabel = 'Not Purchased Yet' | 'Purchased';

interface FilterOptions {
  value: FilterOptionValue;
  label: FilterOptionLabel
}

export type { ListItemData, SortOptionValue, SortOptionLabel, SortOptions, FilterOptions };