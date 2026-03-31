import React, { useState } from "react";
import styled from "styled-components";

import SideMenu from "./base/SideMenu";
import Backdrop from "./base/Backdrop";
import CommentaryNavbar from "./base/CommentaryNavbar";

const CommentaryHome = () => {
  const [sideMenuOpen, setSideMenuOpen] = useState(false);
  const toggleSideMenu = () => {
    setSideMenuOpen((state) => !state);
  };

  return (
    <Container>
      <SideMenu sideMenuOpen={sideMenuOpen} toggleSideMenu={toggleSideMenu} />
      {sideMenuOpen && <Backdrop closeFunction={toggleSideMenu} />}
      <CommentaryNavbar toggleSideMenu={toggleSideMenu} />
    </Container>
  );
};

export default CommentaryHome;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  background-color: ${(props) => props.theme.commentary.colours.mainBackground};
  padding: 10px 0 5px 0;
  align-items: center;
  min-height: 100vh;
  height: ${(props) => (props.showFullScreen ? "100vh" : "100%")};
`;
