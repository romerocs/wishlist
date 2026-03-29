import { forwardRef, type ReactNode } from 'react';
import { createGlobalStyle, styled } from 'styled-components';
import SVGClose from './SVGClose';
import LayoutStack from './LayoutStack';

const PaneGlobalStyle = createGlobalStyle`
  body:has(.pane[open]) {
    overflow: hidden;
    padding-right: 15px;
  }
`;

const PaneDialogStyle = styled.dialog`
  display: block;
  position: fixed;
  width: 100%;
  z-index: 99999999;
  background-color: var(--white);
  top: 0;
  left: auto;
  right: 0;
  height: 100%;
  max-height: 100%;
  overflow-y: scroll;
  max-width: 23.4375rem;
  transform: translateX(100%);
  transition: transform 470ms cubic-bezier(0.16, 0.57, 0.34, 1);

  &[open] {
    transform: translateX(0);
  }

  &::backdrop {
    background: rgb(0 0 0);
    backdrop-filter: blur(4px);
    animation: fadeIn 470ms linear forwards;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 0.5; }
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
const SidePane = forwardRef<HTMLDialogElement, Props>(({ children }, ref) => {
  function handleClose() {
    if (ref && 'current' in ref && ref.current) {
      ref.current.close();
    }
  }

  return (
    <>
      <PaneGlobalStyle />
      <PaneDialogStyle ref={ref} className="pane">
        <LayoutStack gap="var(--s2)">
          <CloseButton onClick={handleClose}>
            <SVGClose />
          </CloseButton>
          {children}
        </LayoutStack>
      </PaneDialogStyle>
    </>
  );
});

SidePane.displayName = 'SidePane';

export default SidePane;
