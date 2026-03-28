import { useState, useEffect, useRef } from 'react';
import supabase from '../utilities/supabase';
import { priorityMap, priorityMapToText, sortOptions, filterOptions } from '../utilities/vars';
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

interface ListItemData {
  id: number;
  list_id: number;
  list_item_name: string;
  list_item_description?: string;
  list_item_url?: string;
  list_item_price?: number | string;
  list_item_is_priority: boolean;
  list_item_is_purchased?: boolean;
  [key: string]: unknown;
}

interface ListData {
  list_name: string;
  [key: string]: unknown;
}

interface Props {
  id: number;
  list: ListData;
  list_items: ListItemData[];
}

function ListViewInner({ id, list, list_items }: Props) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [listItems, setListItems] = useState<ListItemData[]>(() => {
    const unpurchased = list_items.filter((i) => i.list_item_is_purchased !== true);
    return unpurchased.sort((a, b) => (a.list_item_is_priority < b.list_item_is_priority ? 1 : -1));
  });
  const [allItems] = useState<ListItemData[]>(list_items);
  const [currentItem, setCurrentItem] = useState<ListItemData | null>(null);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [itemToAdd, setItemToAdd] = useState<Partial<ListItemData>>({});
  const [filterState, setFilterState] = useState(filterOptions.notpurchased.value);
  const [sortState, setSortState] = useState(sortOptions.priority_high_low.value);

  const deleteModalRef = useRef<HTMLDialogElement>(null);
  const sidePaneEditRef = useRef<HTMLDialogElement>(null);
  const sidePaneAddRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    async function init() {
      const { data } = await supabase.auth.getSession();
      setLoggedIn(Boolean(data.session));
    }
    init();
  }, []);

  // ─── Sort ────────────────────────────────────────────────────────────────────

  function sort(sortType: string, items: ListItemData[] = listItems): ListItemData[] {
    setSortState(sortType);
    const sorted = [...items];
    switch (sortType) {
      case sortOptions.priority_low_high.value:
        sorted.sort((a, b) => Number(a.list_item_is_priority) - Number(b.list_item_is_priority));
        break;
      case sortOptions.priority_high_low.value:
        sorted.sort((a, b) => (a.list_item_is_priority < b.list_item_is_priority ? 1 : -1));
        break;
      case sortOptions.price_high_low.value:
        sorted.sort((a, b) => Number(b.list_item_price ?? 0) - Number(a.list_item_price ?? 0));
        break;
      case sortOptions.price_low_high.value:
        sorted.sort((a, b) => Number(a.list_item_price ?? 0) - Number(b.list_item_price ?? 0));
        break;
    }
    setListItems(sorted);
    return sorted;
  }

  function filter(filterType: string) {
    setFilterState(filterType);
    let filtered: ListItemData[];
    switch (filterType) {
      case 'purchased':
        filtered = allItems.filter((i) => i.list_item_is_purchased);
        break;
      case 'notpurchased':
        filtered = allItems.filter((i) => !i.list_item_is_purchased);
        break;
      case 'link':
        filtered = allItems.filter((i) => i.list_item_url);
        break;
      case 'nolink':
        filtered = allItems.filter((i) => !i.list_item_url);
        break;
      default:
        filtered = [...allItems];
    }
    sort(sortState, filtered);
  }

  // ─── CRUD ─────────────────────────────────────────────────────────────────────

  async function deleteListItem() {
    if (!currentItem) return;
    const { error } = await supabase.from('list_items').delete().eq('id', currentItem.id);
    if (!error) {
      const updated = [...listItems];
      updated.splice(currentItemIndex, 1);
      setListItems(updated);
      deleteModalRef.current?.close();
    } else {
      console.error(error);
    }
  }

  async function editListItemSubmit() {
    if (!currentItem) return;
    const { error } = await supabase
      .from('list_items')
      .update(currentItem)
      .eq('id', currentItem.id);
    if (!error) {
      sidePaneEditRef.current?.close();
      filter(filterState);
    } else {
      console.error(error);
    }
  }

  async function addListItemSubmit() {
    const payload = { ...itemToAdd, list_id: id };
    const { data, error } = await supabase.from('list_items').insert(payload).select();
    if (!error && data?.[0]) {
      setListItems((prev) => [...prev, data[0] as ListItemData]);
      sidePaneAddRef.current?.close();
    } else {
      console.error(error);
    }
  }

  async function handlePriorityChange(index: number, value: PriorityValue) {
    const updatedPriority = priorityMap[value];
    const item = { ...listItems[index], list_item_is_priority: updatedPriority };
    const updated = [...listItems];
    updated[index] = item;
    setListItems(updated);

    const { error } = await supabase
      .from('list_items')
      .update({ list_item_is_priority: updatedPriority })
      .eq('id', item.id);
    if (error) console.error(error);
  }

  function openDeleteListItemModal(itemIndex: number) {
    setCurrentItem(listItems[itemIndex]);
    setCurrentItemIndex(itemIndex);
    deleteModalRef.current?.showModal();
  }

  function openAddListPane() {
    setItemToAdd({});
    sidePaneAddRef.current?.showModal();
  }

  function openEditListPane(itemIndex: number) {
    setCurrentItem({ ...listItems[itemIndex] });
    setCurrentItemIndex(itemIndex);
    sidePaneEditRef.current?.showModal();
  }

  // ─── Render ───────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Delete confirmation modal */}
      <Modal ref={deleteModalRef}>
        <LayoutStack gap="var(--s4)" style={{ textAlign: 'center' }}>
          <p>
            Delete <b>{currentItem?.list_item_name}</b>?
          </p>
          <button className="button" onClick={deleteListItem}>
            <SVGTrash />
          </button>
        </LayoutStack>
      </Modal>

      {/* Edit pane */}
      <SidePane ref={sidePaneEditRef}>
        <div>
          <LayoutStack>
            <h2>Edit</h2>
            <PriorityDropdown
              disabled={Boolean(currentItem?.list_item_is_purchased)}
              priority={
                currentItem
                  ? (priorityMapToText(currentItem.list_item_is_priority) as PriorityValue)
                  : undefined
              }
              index={currentItemIndex}
              type="form"
              onPriorityChange={(val) => {
                if (currentItem) {
                  setCurrentItem({ ...currentItem, list_item_is_priority: priorityMap[val] });
                }
              }}
            />
            <div>
              <input
                type="text"
                placeholder="Name"
                disabled={Boolean(currentItem?.list_item_is_purchased)}
                value={currentItem?.list_item_name ?? ''}
                onChange={(e) => currentItem && setCurrentItem({ ...currentItem, list_item_name: e.target.value })}
              />
            </div>
            <div>
              <input
                type="url"
                placeholder="https://www.amazon.com"
                disabled={Boolean(currentItem?.list_item_is_purchased)}
                value={currentItem?.list_item_url ?? ''}
                onChange={(e) => currentItem && setCurrentItem({ ...currentItem, list_item_url: e.target.value })}
              />
            </div>
            <div className="price">
              <input
                type="number"
                step="0.01"
                placeholder="20.99"
                disabled={Boolean(currentItem?.list_item_is_purchased)}
                value={currentItem?.list_item_price ?? ''}
                onChange={(e) =>
                  currentItem && setCurrentItem({ ...currentItem, list_item_price: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <textarea
                rows={10}
                disabled={Boolean(currentItem?.list_item_is_purchased)}
                value={currentItem?.list_item_description ?? ''}
                onChange={(e) =>
                  currentItem && setCurrentItem({ ...currentItem, list_item_description: e.target.value })
                }
              />
            </div>
            <ActionItem className="purchased-checkbox">
              <input
                type="checkbox"
                checked={Boolean(currentItem?.list_item_is_purchased)}
                onChange={(e) =>
                  currentItem && setCurrentItem({ ...currentItem, list_item_is_purchased: e.target.checked })
                }
              />
              Mark as purchased
            </ActionItem>
            <button className="button button-save" onClick={editListItemSubmit}>
              Save
            </button>
          </LayoutStack>
        </div>
      </SidePane>

      {/* Add pane */}
      <SidePane ref={sidePaneAddRef}>
        <div>
          <LayoutStack>
            <h2>Add Item</h2>
            <PriorityDropdown
              disabled={Boolean(itemToAdd.list_item_is_purchased)}
              priority={priorityMapToText(false) as PriorityValue}
              index={0}
              type="form"
              onPriorityChange={(val) => setItemToAdd((prev) => ({ ...prev, list_item_is_priority: priorityMap[val] }))}
            />
            <div>
              <input
                type="text"
                placeholder="Name"
                disabled={Boolean(itemToAdd.list_item_is_purchased)}
                value={itemToAdd.list_item_name ?? ''}
                onChange={(e) => setItemToAdd((prev) => ({ ...prev, list_item_name: e.target.value }))}
              />
            </div>
            <div>
              <input
                type="url"
                placeholder="https://www.amazon.com"
                disabled={Boolean(itemToAdd.list_item_is_purchased)}
                value={itemToAdd.list_item_url ?? ''}
                onChange={(e) => setItemToAdd((prev) => ({ ...prev, list_item_url: e.target.value }))}
              />
            </div>
            <div className="price">
              <input
                type="number"
                step="0.01"
                placeholder="20.99"
                disabled={Boolean(itemToAdd.list_item_is_purchased)}
                value={itemToAdd.list_item_price ?? ''}
                onChange={(e) =>
                  setItemToAdd((prev) => ({ ...prev, list_item_price: Number(e.target.value) }))
                }
              />
            </div>
            <div>
              <textarea
                rows={10}
                disabled={Boolean(itemToAdd.list_item_is_purchased)}
                value={itemToAdd.list_item_description ?? ''}
                onChange={(e) =>
                  setItemToAdd((prev) => ({ ...prev, list_item_description: e.target.value }))
                }
              />
            </div>
            <button className="button button-save" onClick={addListItemSubmit}>
              Save
            </button>
          </LayoutStack>
        </div>
      </SidePane>

      {/* Main view */}
      <div className="list-view">
        <LayoutStack gap="var(--s8)">
          <h1>{list.list_name}</h1>
          <LayoutStack>
            <LayoutCluster align="flex-end">
              <ListViewFilterSort onSort={sort} onFilter={filter} />
              {loggedIn && (
                <Button onClick={openAddListPane} style={{ marginLeft: 'auto' }}>
                  <LayoutCluster justify="center">
                    <span>Add Item</span>
                    <SVGPlus />
                  </LayoutCluster>
                </Button>
              )}
            </LayoutCluster>

            {listItems.length > 0 ? (
              listItems.map((item, index) => (
                <ListViewItem
                  key={item.id}
                  item={item}
                  index={index}
                  logged_in={loggedIn}
                  onEdit={openEditListPane}
                  onDelete={openDeleteListItemModal}
                  onPriorityChange={handlePriorityChange}
                />
              ))
            ) : (
              <AppItem className="empty-state">
                <LayoutStack>
                  <div className="emoji">😢</div>
                  <div>No Results</div>
                </LayoutStack>
              </AppItem>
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
