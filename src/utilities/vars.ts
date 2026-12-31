import type { SortOptions, FilterOptions } from "../components/types";

export const listPath = '/lists/';
export const priorityMap: Record<string, boolean> = {
	'high': true,
	'low': false
};


export const sortOptions: SortOptions[] = [
	{
		'value': 'when_added_newest_oldest',
		'label': 'When Added: Newest to Oldest'
	},
	{
		'value': 'when_added_oldest_newest',
		'label': 'When Added: Oldest to Newest'
	},
	{
		'value': 'priority_high_low',
		'label': 'Priority: High to Low'
	},
	{
		'value': 'priority_low_high',
		'label': 'Priority: Low to High'
	},
	{
		'value': 'price_high_low',
		'label': 'Price: High to Low'
	},
	{
		'value': 'price_low_high',
		'label': 'Price: Low to High'
	}
];

export const filterOptions: FilterOptions[] = [
	{
		'value': 'notpurchased',
		'label': 'Not Purchased Yet'
	},
	{
		'value': 'purchased',
		'label': 'Purchased'
	}
];

export const priorityMapToText = (bool: boolean) => {
	return Object.keys(priorityMap).find(key => priorityMap[key] === bool);
};
