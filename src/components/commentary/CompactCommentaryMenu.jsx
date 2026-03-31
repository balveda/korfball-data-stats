import React from "react";
import styled from "styled-components";

import Tabs from "../common/Tabs";

const CompactCommentaryMenu = ({ setActiveTabId, tabs }) => {
  return (
    <Container>
      <LeftSide></LeftSide>
      <Tabs
        tabs={tabs}
        setCurrentTabId={setActiveTabId}
        tabLevel={1}
        height={30}
      />
      <RightSide></RightSide>
    </Container>
  );
};

export default CompactCommentaryMenu;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  ${"" /* padding: 5px 5px 0 5px; */}
`;

const LeftSide = styled.div`
  display: flex;
  flex: 1;
  background-color: ${(props) => props.theme.commentary.colours.menuBackground};
  padding-bottom: 5px;
`;

const RightSide = styled.div`
  display: flex;
  flex: 1;
  background-color: ${(props) => props.theme.commentary.colours.menuBackground};
  padding-bottom: 5px;
`;
