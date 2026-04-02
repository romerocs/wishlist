import { useState, useEffect, useRef } from 'react';
import { styled } from 'styled-components';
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

type ListItemDataAdded = Omit<ListItemData, 'id'>;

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
  const [listItems, setListItems] = useState<ListItemData[]>(() => {
    const unpurchased = list_items.filter((i) => i.list_item_is_purchased !== true);
    return unpurchased.sort((a, b) => (a.list_item_is_priority < b.list_item_is_priority ? 1 : -1));
  });

  const [currentItem, setCurrentItem] = useState<ListItemData | null>(null);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [currentItemId, setCurrentItemId] = useState<number>(-1);
  const [currentItemName, setCurrentItemName] = useState<string | undefined>();
  const [currentItemUrl, setCurrentItemUrl] = useState<string | undefined>();
  const [currentItemDescription, setCurrentItemDescription] = useState<string | undefined>();
  const [currentItemPrice, setCurrentItemPrice] = useState<number | undefined>();
  const [currentItemIsPriority, setCurrentItemIsPriority] = useState<boolean>(false);
  const [currentItemIsPurchased, setCurrentItemIsPurchased] = useState<boolean>(false);

  const [itemToAdd, setItemToAdd] = useState<Partial<ListItemData>>({});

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

  function unsetCurrentItemState() {
    setCurrentItemId(-1);
    setCurrentItemName(undefined);
    setCurrentItemUrl(undefined);
    setCurrentItemDescription(undefined);
    setCurrentItemPrice(undefined);
    setCurrentItemIsPurchased(false);
    setCurrentItemIsPriority(false);
  }

  async function editListItemSubmit() {
    if (!currentItemName) {
      throw new Error('Item name cannot be empty');
    }

    const editedItem: ListItemData = {
      id: currentItemId,
      list_id: list_id,
      list_item_name: currentItemName,
      list_item_description: currentItemDescription,
      list_item_price: currentItemPrice,
      list_item_url: currentItemUrl,
      list_item_is_purchased: currentItemIsPurchased,
      list_item_is_priority: currentItemIsPriority
    }

    const { error } = await supabase
      .from('list_items')
      .update(editedItem)
      .eq('id', currentItemId);

    if (!error) {
      const listItemsUpdated = [...listItems];

      listItemsUpdated[currentItemIndex] = editedItem;

      setListItems(listItemsUpdated);

      unsetCurrentItemState();

      sidePaneEditRef.current?.close();
    } else {
      console.error(error);
    }
  }

  async function addListItemSubmit() {
    const payload = { ...itemToAdd, list_id: list_id };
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
    //console.log("fired");
    //setItemToAdd({});
    sidePaneAddRef.current?.showModal();
  }

  function openEditListPane(itemIndex: number) {
    setCurrentItemIndex(itemIndex);
    setCurrentItemToEdit(itemIndex);

    sidePaneEditRef.current?.showModal();
  }


  function setCurrentItemToEdit(itemIndex: number) {
    const itemToEdit = listItems[itemIndex];

    setCurrentItemId(itemToEdit.id);
    setCurrentItemName(itemToEdit.list_item_name);
    setCurrentItemUrl(itemToEdit.list_item_url);
    setCurrentItemDescription(itemToEdit.list_item_description);

    setCurrentItemPrice(() => {
      const currentPriceValue = Number(itemToEdit.list_item_price);

      return currentPriceValue > 0 ? currentPriceValue : undefined;
    });

    setCurrentItemIsPurchased(itemToEdit.list_item_is_purchased);
    setCurrentItemIsPriority(itemToEdit.list_item_is_priority);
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
          <Button onClick={deleteListItem}>
            <SVGTrash />
          </Button>
        </LayoutStack>
      </Modal>

      {/* Edit pane */}
      <SidePane ref={sidePaneEditRef}>
        <form>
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
                id="name"
                disabled={currentItemIsPurchased}
                required
                value={currentItemName}
                onChange={(e) => setCurrentItemName(e.target.value)}
              />
            </div>
            <div>
              <input
                type="url"
                id="url"
                placeholder="https://www.example.com"
                disabled={currentItemIsPurchased}
                value={currentItemUrl}
                onChange={(e) => setCurrentItemUrl(e.target.value)}
              />
            </div>
            <PriceField>
              <input
                type="number"
                id="price"
                step="0.01"
                placeholder="20.99"
                disabled={currentItemIsPurchased}
                value={currentItemPrice}
                onChange={(e) => setCurrentItemPrice(Number(e.target.value))}
              />
            </PriceField>
            <div>
              <textarea
                rows={10}
                id="description"
                disabled={currentItemIsPurchased}
                value={currentItemDescription}
                onChange={(e) => setCurrentItemDescription(e.target.value)}
              />
            </div>
            <PurchasedCheckbox>
              <input
                type="checkbox"
                id="purchased"
                checked={currentItemIsPurchased}
                onChange={(e) => setCurrentItemIsPurchased(Boolean(e.target.value))}
              />
              Mark as purchased
            </PurchasedCheckbox>
            <Button onClick={editListItemSubmit} type="submit">
              Save
            </Button>
          </LayoutStack>
        </form>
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
            <PriceField>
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
            </PriceField>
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
            <Button onClick={addListItemSubmit}>
              Save
            </Button>
          </LayoutStack>
        </div>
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
            </LayoutCluster>

            {listItems.length > 0 ? (
              listItems.map((item, index) => (
                <ListViewItem
                  key={item.id}
                  item={item}
                  index={index}
                  logged_in={loggedIn}
                  onEdit={() => openEditListPane(index)}
                  onDelete={openDeleteListItemModal}
                  onPriorityChange={handlePriorityChange}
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