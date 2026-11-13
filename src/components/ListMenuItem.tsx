'use client';

import { styled } from 'styled-components';
import { useEffect } from 'react';
import { listPath } from '../utilities/vars';
import LayoutCluster from './LayoutCluster';
import AppItem from './AppItem';
import ButtonDelete from './ButtonDelete';
import ButtonEdit from './ButtonEdit';
import ButtonLinkList from './ButtonLinkList';

interface ListItemData {
  list_item_is_purchased?: boolean;
  [key: string]: unknown;
}

interface Props {
  name: string;
  id: number;
  listItems: ListItemData[] | undefined;
  index: number;
  logged_in: boolean;
  onDelete: (index: number) => void;
  onEdit: (index: number) => void;
}

const ListMenuItemStyle = styled(AppItem)`
  padding: var(--s3) var(--padding-inline-app-item);
`;

const Indicator = styled.div`
  margin-right: auto;
  width: 22px;
  height: 22px;
  border-radius: 22px;
  background-color: var(--gray-15);
  color: var(--gray-65);
  font-weight: 700;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: var(--s-2);
`;

export default function ListMenuItem({ name, id, listItems, index, logged_in, onDelete, onEdit }: Props) {

  let unpurchased;
  let itemCount = 0;

  if (listItems !== undefined) {
    unpurchased = listItems.filter((item) => item.list_item_is_purchased !== true);
    itemCount = unpurchased.length;
  }

  const url = `${listPath}${id}`;

  return (
    <ListMenuItemStyle className="list-menu-item">
      <LayoutCluster justify="space-between">
        <h3>{name}</h3>
        <Indicator className="indicator">{itemCount}</Indicator>
        <LayoutCluster>
          {logged_in && <ButtonEdit onClick={() => onEdit(index)} />}
          {logged_in && <ButtonDelete onClick={() => onDelete(index)} />}
          <ButtonLinkList url={url} />
        </LayoutCluster>
      </LayoutCluster>
    </ListMenuItemStyle>
  );
}
