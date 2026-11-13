'use client';

import ActionItem from './ActionItem';
import SVGArrowRight from './SVGArrowRight';

interface Props {
  url?: string;
}

export default function ButtonLinkList({ url }: Props) {
  return (
    <ActionItem>
      <a href={url}>
        <SVGArrowRight width={10} />
      </a>
    </ActionItem>
  );
}
