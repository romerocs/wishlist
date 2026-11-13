'use client';

import { forwardRef, type ReactNode } from 'react';
import { styled } from 'styled-components';
import SVGClose from './SVGClose';
import LayoutStack from './LayoutStack';

const DialogStyle = styled.dialog`
  border-radius: var(--border-radius-1x);
  padding: var(--s3);
  position: absolute;

  &::backdrop {
    background: black;
  }

  &[open] {
    opacity: 1;
    translate: 0 0;
    transition:
      display 300ms linear allow-discrete,
      overlay 300ms linear allow-discrete,
      translate 350ms cubic-bezier(0.186, 0.525, 0.191, 0.964) allow-discrete,
      opacity 250ms linear;

    &::backdrop {
      opacity: 0.75;
    }
  }

  @starting-style {
    &[open] {
      opacity: 0.5;
      translate: 0 20px;
    }
  }
`;

const CloseButton = styled.button`
  color: var(--hotpink-70);
  line-height: 0;
  margin-left: auto;
`;

interface Props {
  children: ReactNode;
}

// Exposes the underlying <dialog> element via ref so parents can call
// ref.current.showModal() / ref.current.close() imperatively.
const Modal = forwardRef<HTMLDialogElement, Props>(({ children }, ref) => {
  function handleClose() {
    if (ref && 'current' in ref && ref.current) {
      ref.current.close();
    }
  }

  return (
    <DialogStyle ref={ref} className="modal-dialog">
      <LayoutStack gap="var(--s2)">
        <CloseButton onClick={handleClose}>
          <SVGClose />
        </CloseButton>
        {children}
      </LayoutStack>
    </DialogStyle>
  );
});

Modal.displayName = 'Modal';

export default Modal;
