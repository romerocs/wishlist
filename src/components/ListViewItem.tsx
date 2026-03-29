import { styled } from 'styled-components';
import { priorityMapToText } from '../utilities/vars';
import LayoutStack from './LayoutStack';
import LayoutCluster from './LayoutCluster';
import AppItem from './AppItem';

const ListItemStyle = styled(AppItem)`
  header {
    line-height: 1;
    padding: var(--s1) var(--app-item-inline-padding);
    border-bottom: 1px solid var(--app-item-border-color);
  }
  .body {
    padding: var(--s6) var(--app-item-inline-padding);
  }
`;

const PriceButton = styled.a`
  display: flex;
  align-items: baseline;
  line-height: 1;
  gap: 10px;
`;
import ButtonDelete from './ButtonDelete';
import ButtonEdit from './ButtonEdit';
import SVGArrowRight from './SVGArrowRight';
import PriorityDropdown from './PriorityDropdown';
import PriorityLabel from './PriorityLabel';
import type { PriorityValue } from './store';

interface ListItem {
  id: number;
  list_item_name: string;
  list_item_description?: string;
  list_item_url?: string;
  list_item_price?: number | string;
  list_item_is_priority: boolean;
  list_item_is_purchased?: boolean;
  [key: string]: unknown;
}

interface Props {
  item: ListItem;
  index: number;
  logged_in: boolean;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  onPriorityChange?: (index: number, value: PriorityValue) => void;
}

export default function ListViewItem({ item, index, logged_in, onEdit, onDelete, onPriorityChange }: Props) {
  const priority = priorityMapToText(item.list_item_is_priority) as PriorityValue | undefined;

  return (
    <ListItemStyle className="list-item">
      <header>
        <LayoutCluster>
          {logged_in ? (
            <PriorityDropdown
              priority={priority}
              index={index}
              type="item"
              onPriorityChange={(val) => onPriorityChange?.(index, val)}
            />
          ) : (
            priority && <PriorityLabel priority={priority} />
          )}
          {logged_in && <ButtonEdit onClick={() => onEdit(index)} />}
          {logged_in && <ButtonDelete onClick={() => onDelete(index)} />}
        </LayoutCluster>
      </header>
      <div className="body">
        <LayoutStack gap="var(--s6)">
          <h2>{item.list_item_name}</h2>
          {item.list_item_description && <p>{item.list_item_description}</p>}
          {item.list_item_url && (
            <PriceButton
              href={item.list_item_url}
              target="_blank"
              className="button"
              style={{ marginRight: 'auto' }}
            >
              {item.list_item_price && <span>${item.list_item_price}</span>}
              <SVGArrowRight style={{ translate: '0 2px' } as React.CSSProperties} />
            </PriceButton>
          )}
        </LayoutStack>
      </div>
    </ListItemStyle>
  );
}
