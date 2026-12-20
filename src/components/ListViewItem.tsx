'use client';

import { styled } from 'styled-components';
import { priorityMapToText } from '../utilities/vars';
import LayoutStack from './LayoutStack';
import LayoutCluster from './LayoutCluster';
import AppItem from './AppItem';
import ButtonLink from './ButtonLink';
import { toSafeHttpUrl } from '../utilities/url';
import SVGFlag from './SVGFlag';

const PriorityTag = styled.div<{ $priority: 'high' | "low" }>`
  padding: 9px;
  line-height: 1;
  background-color: var(--priority-${props => props.$priority}-bg);
  border-radius: var(--border-radius-2x);
  text-transform: capitalize;
  font-size: var(--s-1);

  svg {
    color: var(--priority-${props => props.$priority});
  }
`;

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
import PriorityLabel from './PriorityLabel';
import type { PriorityValue } from './store';
import type { ListItemData } from './ListView';

interface Props {
  item: ListItemData;
  logged_in: boolean;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export default function ListViewItem({ item, logged_in, onEdit, onDelete }: Props) {
  const priority = priorityMapToText(item.list_item_is_priority) as PriorityValue | undefined;
  const href = toSafeHttpUrl(item.list_item_url);

  return (
    <ListItemStyle className="list-item">
      <header>
        <LayoutCluster>
          {priority && <PriorityTag $priority={priority}>
            <LayoutCluster gap='6px'>
              <SVGFlag />
              {priority}
            </LayoutCluster>
          </PriorityTag>}

          {logged_in && <ButtonEdit onClick={() => onEdit(item.id)} />}
          {logged_in && <ButtonDelete onClick={() => onDelete(item.id)} />}
        </LayoutCluster>
      </header>
      <div className="body">
        <LayoutStack gap="var(--s6)">
          <h2>{item.list_item_name}</h2>
          {item.list_item_description && <p>{item.list_item_description}</p>}
          {href && (
            <ButtonLink
              href={href}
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
