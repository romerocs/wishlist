import { useState, useEffect, useRef } from 'react';
import supabase from '../utilities/supabase';
import Button from './Button';
import LayoutStack from './LayoutStack';
import LayoutCluster from './LayoutCluster';
import SVGTrash from './SVGTrash';
import SVGPlus from './SVGPlus';
import ListMenuItem from './ListMenuItem';
import Modal from './Modal';

interface ListItem {
  list_item_is_purchased?: boolean;
  [key: string]: unknown;
}

interface List {
  id: number;
  list_name: string;
  list_items: ListItem[];
  [key: string]: unknown;
}

interface Props {
  lists_server_side: List[];
  url?: string;
}

export default function ListMenu({ lists_server_side, url }: Props) {
  const [lists, setLists] = useState<List[]>(lists_server_side);
  const [listName, setListName] = useState('');
  const [editListIndex, setEditListIndex] = useState(0);
  const [deleteListIndex, setDeleteListIndex] = useState(0);
  const [loggedIn, setLoggedIn] = useState(false);

  const addListModalRef = useRef<HTMLDialogElement>(null);
  const editListModalRef = useRef<HTMLDialogElement>(null);
  const deleteListModalRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    async function init() {
      const { data } = await supabase.auth.getSession();
      setLoggedIn(Boolean(data.session));
    }
    init();
  }, []);

  async function editList() {
    const list = lists[editListIndex];
    const { error } = await supabase
      .from('lists')
      .update({ list_name: listName })
      .eq('id', list.id);

    if (!error) {
      const updated = [...lists];
      updated[editListIndex] = { ...list, list_name: listName };
      setLists(updated);
      editListModalRef.current?.close();
    } else {
      console.error(error);
    }
  }

  async function addList() {
    const { data, error } = await supabase
      .from('lists')
      .insert([{ list_name: listName }])
      .select();

    if (!error && data) {
      setLists([...lists, ...data]);
      addListModalRef.current?.close();
    } else {
      console.error(error);
    }
  }

  async function deleteList() {
    const list = lists[deleteListIndex];
    const { error } = await supabase.from('lists').delete().eq('id', list.id);

    if (!error) {
      const updated = [...lists];
      updated.splice(deleteListIndex, 1);
      setLists(updated);
      deleteListModalRef.current?.close();
    } else {
      console.error(error);
    }
  }

  function openEditListModal(index: number) {
    setEditListIndex(index);
    setListName(lists[index].list_name);
    editListModalRef.current?.showModal();
  }

  function openAddListModal() {
    setListName('');
    addListModalRef.current?.showModal();
  }

  function openDeleteListModal(index: number) {
    setDeleteListIndex(index);
    setListName(lists[index].list_name);
    deleteListModalRef.current?.showModal();
  }

  if (!lists.length) return null;

  return (
    <>
      <Modal ref={addListModalRef}>
        <LayoutStack gap="var(--s4)">
          <input
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            placeholder="List name"
          />
          <button className="button" onClick={addList}>
            Add List
          </button>
        </LayoutStack>
      </Modal>

      <Modal ref={editListModalRef}>
        <LayoutStack gap="var(--s4)">
          <input
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            placeholder="Raindrops on roses"
          />
          <button className="button" onClick={editList}>
            Save
          </button>
        </LayoutStack>
      </Modal>

      <Modal ref={deleteListModalRef}>
        <LayoutStack gap="var(--s4)" style={{ textAlign: 'center' }}>
          <p>
            Delete <b>{listName}</b>?
          </p>
          <button className="button" onClick={deleteList}>
            <SVGTrash />
          </button>
        </LayoutStack>
      </Modal>

      <nav className="list-navigation">
        <LayoutStack gap="var(--s-2)">
          {loggedIn && (
            <Button onClick={openAddListModal} style={{ marginLeft: 'auto' }}>
              <LayoutCluster justify="center">
                <span>Add List</span>
                <SVGPlus />
              </LayoutCluster>
            </Button>
          )}
          {lists.map((list, index) => (
            <ListMenuItem
              key={list.id}
              name={list.list_name}
              id={list.id}
              listItems={list.list_items}
              index={index}
              logged_in={loggedIn}
              onEdit={openEditListModal}
              onDelete={openDeleteListModal}
            />
          ))}
        </LayoutStack>
      </nav>
    </>
  );
}
