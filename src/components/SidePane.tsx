import { forwardRef, type ReactNode } from 'react';
import SVGClose from './SVGClose';
import LayoutStack from './LayoutStack';

interface Props {
  children: ReactNode;
}

// Exposes the underlying <dialog> element via ref so parents can call
// ref.current.showModal() / ref.current.close() imperatively.
const SidePane = forwardRef<HTMLDialogElement, Props>(({ children }, ref) => {
  function handleClose() {
    if (ref && 'current' in ref && ref.current) {
      ref.current.close();
    }
  }

  return (
    <dialog ref={ref} className="pane">
      <LayoutStack gap="var(--s2)">
        <button className="close" onClick={handleClose}>
          <SVGClose />
        </button>
        {children}
      </LayoutStack>
    </dialog>
  );
});

SidePane.displayName = 'SidePane';

export default SidePane;
