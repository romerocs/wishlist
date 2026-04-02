import { styled } from 'styled-components';
import { priorityMapToText } from '../utilities/vars';
import LayoutStack from './LayoutStack';
import LayoutCluster from './LayoutCluster';
import AppItem from './AppItem';
import ButtonLink from './ButtonLink';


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
import type { ListItemData } from './ListView';

interface Props {
  item: ListItemData;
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
            <ButtonLink
              href={item.list_item_url}
              openInNewWindow={true}
              style={{ marginRight: 'auto' }}
            >
              {item.list_item_price && <span>${item.list_item_price}</span>}
              <SVGArrowRight style={{ translate: '0 2px' } as React.CSSProperties} />
            </ButtonLink>
          )}
        </LayoutStack>
      </div>
    </ListItemStyle>
  );
}
