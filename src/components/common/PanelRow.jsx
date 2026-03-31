import React from "react";
import styled from "styled-components";

const PanelRow = (props) => {
  return <Container {...props}>{props.children}</Container>;
};

export default PanelRow;

const Container = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.accent ? props.theme.colours.rowBackgroundAccent : null};
  width: 100%;
  padding: 5px;
  align-items: center;
  opacity: ${(props) => (props.fade ? 0.5 : 1)};
  border-bottom: ${(props) =>
    props.borderBottom
      ? `1px solid ${props.theme.colours.whiteOpacity20}`
      : ``};
`;
