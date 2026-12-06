import styled from "styled-components";
import React from "react";
import type { JSX } from "react";
const ShowForSrStyled = styled.span`
  position: absolute !important;
  left: -10000px !important;
  top: auto !important;
  width: 1px !important;
  height: 1px !important;
  overflow: hidden !important;
`;

interface ShowForSrTypes {
  children: string | JSX.Element | JSX.Element[];
}

export default function ShowForSr({ children }: ShowForSrTypes) {
  return <ShowForSrStyled>{children}</ShowForSrStyled>
}