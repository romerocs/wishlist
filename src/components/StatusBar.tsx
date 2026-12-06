
import type { statusType } from "./_hooks/useStatus";
import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useState } from "react";
import LayoutCluster from "./LayoutCluster";
import { styled } from 'styled-components';
import SVGClose from "./SVGClose";
import ShowForSr from "./ShowForSr";

interface StatusBarTypes {
  status: statusType;
  message: string | undefined;
  resetCallback: () => void;
}

const TRANSITION_ENTER_DURATION = 650;
const TRANSITION_EXIT_DURATION = 150;

const StatusBarStyled = styled.div<{ $status: statusType, $showStatusBar: boolean, $exitTransitionDuration: number }>`
    position: fixed;
    z-index: 10;
    top: 0;
    width: auto;
    left: 50%;
    text-align: center;
    translate: -50% calc(-100%);
    padding: 8px 12px;
    border-radius: var(--border-radius-1x);
    border-width: 1px;
    border-style: solid;
    visibility: hidden;
    color:  ${props => props.$status === 'error' || props.$status === 'success' ? `var(--color-${props.$status})` : 'gray'};
    background-color:  ${props => props.$status === 'error' || props.$status === 'success' ? `var(--color-${props.$status}-bg)` : 'gray'};
    border-color:  ${props => props.$status === 'error' || props.$status === 'success' ? `var(--color-${props.$status}-border)` : 'gray'};
    transition: translate ${props => props.$exitTransitionDuration}ms cubic-bezier(0.33, 1, 0.68, 1);

    ${props => props.$showStatusBar === true && `
        visibility: visible;
        translate: -50% 1rem;
        transition: translate ${TRANSITION_ENTER_DURATION}ms linear(0, 0.009 1.4%, 0.032 2.8%, 0.131 6%, 0.265 9.1%, 0.675 17.6%, 0.88 22.8%, 0.953 25.2%, 1.014 27.7%, 1.062 30.3%, 1.094 32.9%, 1.121 37.2%, 1.121 42.2%, 1.102 46.7%, 1.019 61.2%, 0.989 71.5%, 0.985 81.1%, 1);
      `}
    `;


function statusBarReset(setStatus: Dispatch<SetStateAction<statusType>>, setStatusBarMessage: Dispatch<SetStateAction<string | undefined>>): void {
  setStatus('idle');
  setStatusBarMessage('');
}

//convert this to a popup?
export default function StatusBar({ status, message, resetCallback }: StatusBarTypes) {
  const [showStatusBar, setShowStatusBar] = useState(false);
  const [exitTransitionDuration, setExitTransitionDuration] = useState(TRANSITION_EXIT_DURATION);
  const validStatus = status === 'success' || status === 'error';


  useEffect(() => {
    if (!message && !validStatus) return;

    setShowStatusBar(true);

    let timerId = null;

    //only autoclose if status === success
    if (status === 'success') {
      timerId = setTimeout(() => {

        setShowStatusBar(false);

        setTimeout(() => {
          resetCallback();
        }, TRANSITION_EXIT_DURATION);

      }, 3000);
    }

    return () => {
      if (timerId) {
        clearTimeout(timerId);
      }
    }

  }, [status, validStatus, message]);

  const closeStatusBarHandler = () => {
    setExitTransitionDuration(0);
    setShowStatusBar(false);
    resetCallback();
  };

  return <StatusBarStyled $showStatusBar={showStatusBar} $status={status} $exitTransitionDuration={exitTransitionDuration}>
    <LayoutCluster gap="8px">

      {message}

      {status === 'error' && <button onClick={closeStatusBarHandler}>
        <ShowForSr>Close</ShowForSr>
        <SVGClose />
      </button>}
    </LayoutCluster>
  </StatusBarStyled>;
}

export { statusBarReset };