import type { SortOptions } from "../components/types";

export const mode = import.meta.env.MODE;
export const url = import.meta.env.BASE_URL;
export const listPath = '/lists/';
export const priorityMap = {
	'high': true,
	'low': false
};


export const sortOptions: SortOptions[] = [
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

export const filterOptions = [
	{
		'value': 'notpurchased',
		'label': 'Not Purchased Yet'
	},
	{
		'value': 'purchased',
		'label': 'Purchased'
	}
];

export const priorityMapToText = (bool) => {
	return Object.keys(priorityMap).find(key => priorityMap[key] === bool);
};