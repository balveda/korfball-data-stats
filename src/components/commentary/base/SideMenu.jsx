import React from "react";
import styled from "styled-components";

import { Close as CloseIcon } from "@styled-icons/material/Close";
import { AccountBox as AccountIcon } from "@styled-icons/material/AccountBox";
import { useUser } from "auth/UserContext";

import CommentaryUserMenu from "./CommentaryUserMenu";

import IconWrapper from "components/common/IconWrapper";

const SideMenu = ({ sideMenuOpen, toggleSideMenu }) => {
  const { user } = useUser();
  return (
    <Container show={sideMenuOpen}>
      <CloseIconWrapper
        colour="white"
        size={30}
        onClick={() => toggleSideMenu(false)}
        clickable
      >
        <CloseIcon />
      </CloseIconWrapper>
      <LinksSection>
        <MainLinks></MainLinks>
        <Divider />
        <MainLinks></MainLinks>
        <Divider />
        {user ? (
          <AvatarImage
            avatarImage={user.picture}
            alt="avatar"
            title="you are logged in"
          />
        ) : (
          <AccountIconWrapper colour="white" size={30}>
            <AccountIcon />
          </AccountIconWrapper>
        )}
        <CommentaryUserMenu
          user={user}
          closeMenu={() => toggleSideMenu(false)}
        />
        <Divider />
      </LinksSection>
    </Container>
  );
};

export default SideMenu;

const Container = styled.div`
  height: 100%;
  color: ${(props) => props.theme.colours.navbarColour};
  background: ${(props) => props.theme.colours.navbarBackground};
  position: fixed;
  top: 0;
  right: 0;
  width: 70%;
  max-width: 400px;
  z-index: 80000;
  transform: translateX(100%);
  transition: transform 0.3s ease-out;
  transform: ${(props) => (props.show ? "translateX(0)" : "")};
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const AvatarImage = styled.div`
  display: flex;
  width: 25px;
  height: 25px;
  background-image: url(${(props) => props.avatarImage});
  border-radius: 50%;
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center center;
  margin: 0 auto 15px auto;
`;

const AccountIconWrapper = styled(IconWrapper)`
  margin: 0 auto 10px auto;
`;

const CloseIconWrapper = styled(IconWrapper)`
  margin: 10px 10px 10px auto;
`;

const Divider = styled.div`
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity35};
  margin: 10px;
`;

const LinksSection = styled.div`
  display: flex;
  flex-direction: column;
  margin-top: 50px;
  width: 100%;
  height: 100%;
`;

const MainLinks = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;
