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
  listItems: ListItemData[];
  index: number;
  logged_in: boolean;
  onDelete: (index: number) => void;
  onEdit: (index: number) => void;
}

export default function ListMenuItem({ name, id, listItems, index, logged_in, onDelete, onEdit }: Props) {
  const unpurchased = listItems.filter((item) => item.list_item_is_purchased !== true);
  const itemCount = unpurchased.length;
  const url = `${listPath}${id}`;

  return (
    <AppItem className="list-menu-item">
      <LayoutCluster justify="space-between">
        <h3>{name}</h3>
        <div className="indicator">{itemCount}</div>
        <LayoutCluster>
          {logged_in && <ButtonEdit onClick={() => onEdit(index)} />}
          {logged_in && <ButtonDelete onClick={() => onDelete(index)} />}
          <ButtonLinkList url={url} />
        </LayoutCluster>
      </LayoutCluster>
    </AppItem>
  );
}
