'use client';


import { useState, useEffect, useRef, useId } from 'react';
import { styled } from 'styled-components';
import { priorityMap, priorityMapToText, sortOptions, filterOptions } from '../utilities/vars';
import Select from 'react-select'
import Button from './Button';
import LayoutStack from './LayoutStack';
import ActionItem from './ActionItem';
import type { ListItemData } from './ListView';
import { toSafeHttpUrl } from '../utilities/url';

const PriceField = styled.div`
  position: relative;

  &::before {
    content: "";
    position: absolute;
    top: 50%;
    left: var(--padding-input);
    translate: 0 -50%;
    width: 16px;
    height: 16px;
    background-image: var(--icon-dollar-sign);
    background-size: cover;
  }

  input {
    padding-left: 30px;
  }
`;

const PurchasedCheckbox = styled(ActionItem)`
  --purchased-checkbox-color: var(--grass-green);
  --color-hollow-button-border: var(--purchased-checkbox-color);
  position: relative;
  color: var(--hunter-green);
  padding: var(--s1) var(--action-item-inline-padding);
  gap: 8px;

  input {
    -webkit-appearance: none;
    appearance: none;
    width: 15px;
    height: 15px;
    border-radius: 15px;
    border: 1px solid var(--purchased-checkbox-color);
  }

  input::before {
    content: "";
    display: block;
    background-image: var(--icon-checkmark);
    background-size: 90%;
    background-color: var(--purchased-checkbox-color);
    opacity: 0;
  }

  input:checked::before {
    opacity: 1;
  }
`;

interface Props {
  formKey?: string;
  title: string;
  initialValues?: Partial<ListItemData>;
  onSubmit: (data: Partial<ListItemData>) => Promise<void>
}

export default function ListViewItemForm({ formKey, initialValues, title, onSubmit }: Props) {
  const [itemData, setItemData] = useState<Partial<ListItemData>>(initialValues || {});

  const formRef = useRef<HTMLFormElement | null>(null);
  const selectPriorityId = useId();

  useEffect(() => {
    if (!initialValues) return;

    setItemData(initialValues);
  }, [initialValues]);

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>): void => {
    if (!formRef.current) return;

    e.preventDefault();

    if (!formRef.current.checkValidity()) return;

    const raw = itemData.list_item_url?.trim();
    const safeUrl = toSafeHttpUrl(raw);

    if (raw && !safeUrl) {
      //setUrlError('Enter a full http:// or https:// link.'); // add a useState for this and render it under the field
      return;
    }

    e.stopPropagation();
    onSubmit({ ...itemData, list_item_url: safeUrl ?? null });
  }

  interface PriorityOption {
    value: 'high' | 'low';
    label: 'High Priority' | 'Low Priority'
  }

  const options: PriorityOption[] = [{ value: 'high', label: 'High Priority' }, { value: 'low', label: 'Low Priority' }];

  return (
    <form ref={formRef} onSubmit={handleSubmit} key={formKey}>
      <LayoutStack>
        <h2>{title}</h2>

        <Select instanceId={selectPriorityId} options={options} value={
          options.find(option => {
            const selection = priorityMapToText(itemData.list_item_is_priority ?? false);
            return selection === option.value
          })
        } onChange={(e) => e && setItemData(prev => ({ ...prev, list_item_is_priority: priorityMap[e.value] }))} />

        <div>
          <input
            type="text"
            placeholder="Name"
            id="name"
            disabled={itemData?.list_item_is_purchased}
            required
            value={itemData.list_item_name ?? ''}
            onChange={(e) => setItemData(prev => ({ ...prev, list_item_name: e.target.value }))}
          />
        </div>
        <div>
          <input
            type="url"
            id="url"
            placeholder="https://www.example.com"
            disabled={itemData?.list_item_is_purchased}
            value={itemData?.list_item_url ?? ''}
            onChange={(e) => setItemData(prev => ({ ...prev, list_item_url: e.target.value }))}
          />
        </div>
        <PriceField>
          <input
            type="number"
            id="price"
            step="0.01"
            placeholder="20.99"
            disabled={itemData?.list_item_is_purchased}
            value={itemData?.list_item_price ?? ''}
            onChange={(e) => setItemData(prev => ({ ...prev, list_item_price: Number(e.target.value) }))}
          />
        </PriceField>
        <div>
          <textarea
            rows={10}
            id="description"
            disabled={itemData?.list_item_is_purchased}
            value={itemData?.list_item_description ?? ''}
            onChange={(e) => setItemData(prev => ({ ...prev, list_item_description: e.target.value }))}
          />
        </div>
        <PurchasedCheckbox>
          <input
            type="checkbox"
            id="purchased"
            checked={itemData?.list_item_is_purchased ?? false}
            onChange={(e) => setItemData(prev => ({ ...prev, list_item_is_purchased: Boolean(e.target.checked) }))}
          />
          Mark as purchased
        </PurchasedCheckbox>
        <Button type="submit">
          Save
        </Button>
      </LayoutStack>
    </form>
  )
}