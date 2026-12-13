'use client';

import { useState, useEffect, useRef, useId } from 'react';
import { styled } from 'styled-components';
import supabase from '../utilities/supabase';
import { priorityMap, priorityMapToText, sortOptions, filterOptions } from '../utilities/vars';
import Select, { SingleValue } from 'react-select';
import ActionItem from './ActionItem';
import Button from './Button';
import LayoutStack from './LayoutStack';
import LayoutCluster from './LayoutCluster';
import ListViewFilterSort from './ListViewFilterSort';
import ListViewItem from './ListViewItem';
import Modal from './Modal';
import SVGPlus from './SVGPlus';
import SVGTrash from './SVGTrash';
import SidePane from './SidePane';
import PriorityDropdown from './PriorityDropdown';
import AppItem from './AppItem';
import { AppProvider } from './store';
import type { PriorityValue } from './store';
import { type ListItemData, type SortOptionValue, type SortOptionLabel, type SortOptions, FilterOptions } from './types';
import ListViewItemForm from './ListViewItemForm';
import useStatus from './_hooks/useStatus';
import StatusBar, { statusBarReset } from './StatusBar';
import useStatusBarMessage from './_hooks/useStatusBarMessage';
import comparators from '@/utilities/comparators';

const EmptyState = styled(AppItem)`
  display: grid;
  place-content: center;
  font-size: var(--s4);
  aspect-ratio: 2/1;
  text-align: center;
`;

const Emoji = styled.div`
  font-size: var(--s9);
  line-height: 1;
`;

interface ListData {
  list_name: string;
}

interface Props {
  list_id: number;
  list: ListData;
  list_items: ListItemData[];
}

function ListViewInner({ list_id, list, list_items }: Props) {
  const [loggedIn, setLoggedIn] = useState(false);

  const [allItems, setAllItems] = useState<ListItemData[]>(list_items);

  const [sortState, setSortState] = useState<SortOptions>({ value: 'priority_high_low', label: 'Priority: High to Low' });
  const [filterState, setFilterState] = useState<FilterOptions>({ value: 'notpurchased', label: 'Not Purchased Yet' });

  const visibleItems = (() => {
    let items = allItems;

    switch (filterState.value) {
      case 'notpurchased':
        items = items = items.filter(i => i.list_item_is_purchased !== true);
        break;
      case 'purchased':
        items = items.filter(i => i.list_item_is_purchased === true);
        break;
    }
    //all items falls through untouched

    return [...items].sort(comparators[sortState.value]);
  })();

  const [currentItem, setCurrentItem] = useState<ListItemData | null>(null);

  const deleteModalRef = useRef<HTMLDialogElement>(null);
  const sidePaneEditRef = useRef<HTMLDialogElement>(null);
  const sidePaneAddRef = useRef<HTMLDialogElement>(null);



  const [formSession, setFormSession] = useState(0);

  const [status, setStatus] = useStatus();
  const [statusBarMessage, setStatusBarMessage] = useStatusBarMessage();

  const selectSortId = useId();
  const selectFilterId = useId();

  const resetStatusBar = () => {
    statusBarReset(setStatus, setStatusBarMessage);
  };


  useEffect(() => {
    async function init() {
      const { data } = await supabase.auth.getSession();
      setLoggedIn(Boolean(data.session));
    }
    init();
  }, []);


  async function deleteListItemSubmit(e: React.SubmitEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();

    if (!currentItem) return;

    const { error } = await supabase.from('list_items').delete().eq('id', currentItem.id);
    if (!error) {
      setAllItems(prev => {
        return prev.filter(i => i.id !== currentItem.id);
      });
      deleteModalRef.current?.close();
    } else {
      console.error(error);
    }
  }

  async function editListItemSubmit(formData: Partial<ListItemData>) {
    const { error } = await supabase
      .from('list_items')
      .update(formData)
      .eq('id', formData.id);

    if (!error && formData.id && formData.list_id && formData.list_item_name) {

      setAllItems(prev => {
        return prev.map(i => {
          return i.id === formData.id ? { ...i, ...formData } : i;
        })
      });

      sidePaneEditRef.current?.close();

    } else {
      console.error(error);
    }
  }

  async function addListItemSubmit(formData: Partial<ListItemData>) {
    if (!formData.list_id) {
      throw new Error('List ID cannot be empty');
    }

    const { data, error } = await supabase.from('list_items').insert(formData).select();

    if (!error && data) {
      const [listItemData] = data;

      setAllItems((prev) => [listItemData, ...prev]);

      sidePaneAddRef.current?.close();
    } else {
      console.error(error);
    }
  }

  async function handlePriorityChange(index: number, value: PriorityValue) {
    const updatedPriority = priorityMap[value];
    const item = { ...allItems[index], list_item_is_priority: updatedPriority };
    const updated = [...allItems];
    updated[index] = item;
    setAllItems(updated);

    const { error } = await supabase
      .from('list_items')
      .update({ list_item_is_priority: updatedPriority })
      .eq('id', item.id);
    if (error) console.error(error);
  }

  function openDeleteListItemModal(itemId: number) {

    const currentItem: ListItemData | undefined = allItems.find(item => item.id === itemId);

    setCurrentItem(currentItem ? { ...currentItem } : null);
    deleteModalRef.current?.showModal();
  }

  function openAddListPane() {
    setFormSession((n) => n + 1);

    sidePaneAddRef.current?.showModal();
  }

  function openEditListPane(itemId: number) {
    setFormSession((n) => n + 1);

    const currentItem: ListItemData | undefined = allItems.find(item => item.id === itemId);

    setCurrentItem(currentItem ? { ...currentItem } : null);

    sidePaneEditRef.current?.showModal();
  }

  function sortHandler(selection: SingleValue<SortOptions>) {
    if (selection) setSortState(selection);
  }

  function filterHandler(selection: SingleValue<FilterOptions>) {
    if (selection) setFilterState(selection);
  }

  return (
    <>
      <StatusBar status={status} message={statusBarMessage} resetCallback={resetStatusBar} />
      {/* Delete confirmation modal */}
      <Modal ref={deleteModalRef}>
        <form onSubmit={deleteListItemSubmit}>

          <LayoutStack gap="var(--s4)" style={{ textAlign: 'center' }}>
            <p>
              Delete <b>{currentItem?.list_item_name}</b>?
            </p>
            <Button type='submit' aria-label='Delete List Item'>
              <SVGTrash />
            </Button>
          </LayoutStack>
        </form>
      </Modal>

      {/* Edit pane */}
      <SidePane ref={sidePaneEditRef}>
        <ListViewItemForm formKey={`edit-${formSession}-${currentItem?.id}`} title="Edit Item" initialValues={currentItem ?? undefined} onSubmit={editListItemSubmit} />
      </SidePane>

      {/* Add pane */}
      <SidePane ref={sidePaneAddRef}>
        <ListViewItemForm formKey={`add-${formSession}`} title="Add Item" onSubmit={addListItemSubmit} initialValues={{ list_id: list_id }} />
      </SidePane>

      {/* Main view */}
      <div className="list-view">
        <LayoutStack gap="var(--s8)">
          <h1>{list.list_name}</h1>
          <LayoutStack>
            <LayoutCluster align="flex-end">
              {loggedIn && (
                <Button onClick={openAddListPane}>
                  <LayoutCluster justify="center">
                    <span>Add Item</span>
                    <SVGPlus />
                  </LayoutCluster>
                </Button>
              )}

              <Select instanceId={`${selectSortId}-sort-select`} options={sortOptions} value={sortState} onChange={sortHandler} />
              <Select instanceId={`${selectSortId}-filter-select`} options={filterOptions} value={filterState} onChange={filterHandler} />
            </LayoutCluster>

            {visibleItems.length > 0 ? (
              visibleItems.map((item, index) => (
                <ListViewItem
                  key={item.id}
                  item={item}
                  index={index}
                  logged_in={loggedIn}
                  onEdit={() => openEditListPane(item.id)}
                  onDelete={openDeleteListItemModal}
                />
              ))
            ) : (
              <EmptyState>
                <LayoutStack>
                  <Emoji>😢</Emoji>
                  <div>No Results</div>
                </LayoutStack>
              </EmptyState>
            )}
          </LayoutStack>
        </LayoutStack>
      </div>
    </>
  );
}

// Wrap with AppProvider so PriorityDropdown can dispatch to context within this island
export default function ListView(props: Props) {
  return (
    <AppProvider>
      <ListViewInner {...props} />
    </AppProvider>
  );
}

export type { ListItemData };