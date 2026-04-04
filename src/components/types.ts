interface ListItemData {
  id: number;
  list_id: number;
  list_item_name: string;
  list_item_description?: string | undefined;
  list_item_url?: string;
  list_item_price?: number | undefined;
  list_item_is_priority: boolean;
  list_item_is_purchased: boolean;
}

export type { ListItemData };