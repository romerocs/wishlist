'use client';

import { useState, useEffect, useRef } from 'react';
import supabase from '../utilities/supabase';
import useStatus from './_hooks/useStatus';
import Button from './Button';
import LayoutStack from './LayoutStack';
import SVGTrash from './SVGTrash';
import SVGPlus from './SVGPlus';
import ListMenuItem from './ListMenuItem';
import Modal from './Modal';
import StatusBar, { statusBarReset } from './StatusBar';
import useStatusBarMessage from './_hooks/useStatusBarMessage';
import ShowForSr from './ShowForSr';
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
}

export default function ListMenu({ lists_server_side }: Props) {
  const [lists, setLists] = useState<List[]>(lists_server_side);
  const [listName, setListName] = useState('');
  const [editListIndex, setEditListIndex] = useState(0);
  const [deleteListIndex, setDeleteListIndex] = useState(0);
  const [loggedIn, setLoggedIn] = useState(false);
  const [status, setStatus] = useStatus();
  const [statusBarMessage, setStatusBarMessage] = useStatusBarMessage();
  const addListModalRef = useRef<HTMLDialogElement>(null);
  const editListModalRef = useRef<HTMLDialogElement>(null);
  const deleteListModalRef = useRef<HTMLDialogElement>(null);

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

  async function handleEditListSubmit(e: React.SubmitEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();

    setStatus('loading');

    const list = lists[editListIndex];
    const { error } = await supabase
      .from('lists')
      .update({ list_name: listName })
      .eq('id', list.id);

    if (!error) {
      const updated = [...lists];
      updated[editListIndex] = { ...list, list_name: listName };
      setLists(updated);
      setStatus('success');
      setStatusBarMessage('List Updated!');

      editListModalRef.current?.close();
    } else {
      console.error(error);
      setStatus('error');
      setStatusBarMessage('Sorry, there has been an error. Try refreshing the app.');
    }
  }

  async function handleAddListSubmit(e: React.SubmitEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();

    setStatus('loading');

    const { data, error } = await supabase
      .from('lists')
      .insert([{ list_name: listName }])
      .select();

    if (!error && data) {
      setLists([...lists, ...data]);

      setStatus('success');
      setStatusBarMessage('List Added!');

    } else {
      console.error(error);
      setStatus('error');
      setStatusBarMessage('Sorry, there has been an error. Try refreshing the app.');
    }

    addListModalRef.current?.close();
  }

  async function handleDeleteListSubmit(e: React.SubmitEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();

    setStatus('loading');

    const list = lists[deleteListIndex];
    const { error } = await supabase.from('lists').delete().eq('id', list.id);

    if (!error) {
      const updated = [...lists];
      updated.splice(deleteListIndex, 1);
      setLists(updated);
      deleteListModalRef.current?.close();

      setStatus('success');
      setStatusBarMessage('List Deleted!');
    } else {
      console.error(error);
      setStatus('error');
      setStatusBarMessage('Sorry, there has been an error. Try refreshing the app.');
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
      <StatusBar status={status} message={statusBarMessage} resetCallback={resetStatusBar} />

      <Modal ref={addListModalRef}>
        <form onSubmit={handleAddListSubmit}>
          <LayoutStack gap="var(--s4)">
            <input
              id="add-list-input"
              aria-label="List Name"
              value={listName}
              required
              onChange={(e) => setListName(e.target.value)}
              placeholder="List name"
            />
            <Button type='submit'>
              {/* idle: Add List, loading: spinner (aria-label: Loading), success: checkmark (aria-label: Added),  error: tbd*/}
              {status === 'idle' && 'Add List'}
              {status === 'loading' && 'Loading...'}
              {status === 'success' && 'List Added!'}
              {status === 'error' && 'Error'}
            </Button>
          </LayoutStack>
        </form>
      </Modal>

      <Modal ref={editListModalRef}>
        <form onSubmit={handleEditListSubmit}>
          <LayoutStack gap="var(--s4)">
            <input
              id="edit-list-input"
              aria-label="List Name"
              value={listName}
              required
              onChange={(e) => setListName(e.target.value)}
              placeholder="Raindrops on roses"
            />
            <Button type="submit">
              Save
            </Button>
          </LayoutStack>
        </form>
      </Modal>

      <Modal ref={deleteListModalRef}>
        <form onSubmit={handleDeleteListSubmit}>
          <LayoutStack gap="var(--s4)" style={{ textAlign: 'center' }}>
            <p>
              Delete <b>{listName}</b>?
            </p>
            <Button type='submit'>
              <ShowForSr>Delete list</ShowForSr>
              <SVGTrash />
            </Button>
          </LayoutStack>
        </form>
      </Modal>

      <nav className="list-navigation">
        <LayoutStack gap="var(--s-2)">
          {loggedIn && (
            <Button onClick={openAddListModal} style={{ marginLeft: 'auto' }}>
              <span>Add List</span>
              <SVGPlus />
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
