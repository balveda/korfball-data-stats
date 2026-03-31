import React, { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { useUser } from "auth/UserContext";

import { Menu as MenuIcon } from "@styled-icons/material/Menu";
import { AccountBox } from "@styled-icons/material/AccountBox";
import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import UserMenu from "./CommentaryUserMenu";
import IconWrapper from "../../common/IconWrapper";

const CommentaryNavbar = ({ toggleSideMenu }) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { isAuthenticated, user, isLoading } = useUser();

  return (
    <Container data-test-id="mainNav">
      <Bar>
        <LeftBar>
          <NavLink>
            <Link to="/commentary" style={{ textDecoration: "none" }}>
              korfball.io - Commentary
            </Link>
          </NavLink>
        </LeftBar>
        <Spacer />
        <NavLinks></NavLinks>
        <MenuIconWrapper
          colour="white"
          size={30}
          onClick={toggleSideMenu}
          clickable
        >
          <MenuIcon />
        </MenuIconWrapper>

        <AccountSection
          onMouseEnter={() => setUserMenuOpen(true)}
          onMouseLeave={() => setUserMenuOpen(false)}
        >
          {!isLoading && isAuthenticated && user ? (
            <AccountIconWrapperLink to="/dashboard">
              <AvatarImage
                avatarImage={user.picture}
                alt="avatar"
                title="you are logged in"
                width="25px"
                height="25px"
              />
            </AccountIconWrapperLink>
          ) : (
            <AccountIconWrapper colour="white" size={30}>
              <AccountIcon />
            </AccountIconWrapper>
          )}

          <UserMenuIcon size={26}>
            {userMenuOpen ? <LessIcon /> : <MoreIcon />}
          </UserMenuIcon>
          {userMenuOpen && (
            <UserMenuWrapper>
              <UserMenu user={user} closeMenu={() => setUserMenuOpen(false)} />
            </UserMenuWrapper>
          )}
        </AccountSection>
      </Bar>
    </Container>
  );
};

export default CommentaryNavbar;

const Container = styled.div`
  height: 60px;
  transition: all 0.5s;
  padding: "10px 5px";
  color: ${(props) => props.theme.colours.navbarColour};
  background: ${(props) => props.theme.colours.navbarBackground};
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 200;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  width: 100%;
  z-index: 10000;
`;

const AccountSection = styled.div`
  display: flex;
  width: 70px;
  margin-left: 10px;
  justify-content: flex-end;
  @media (max-width: 900px) {
    display: none;
  }
`;

const UserMenuWrapper = styled.div`
  position: absolute;
  right: 10px;
  top: 35px;
  color: ${(props) => props.theme.colours.navbarColour};
  background-color: ${(props) => props.theme.colours.navbarBackground};
`;

const MenuIconWrapper = styled(IconWrapper)`
  display: none;
  @media (max-width: 900px) {
    display: flex;
  }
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
`;

const AccountIconWrapperLink = styled(Link)`
  display: flex;
  width: 30px;
  text-decoration: none;
  color: ${(props) => props.theme.colours.mainColour};
`;

const AccountIconWrapper = styled.div`
  display: flex;
  width: 30px;
  color: ${(props) => props.theme.colours.mainColour};
`;

const UserMenuIcon = styled(IconWrapper)``;

const Bar = styled.div`
  display: flex;
  height: 100%;
  align-items: center;
  margin: auto;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  padding: 0 10px;
  position: relative;
`;

const NavLinks = styled.ul`
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  align-items: center;
  @media (max-width: 900px) {
    display: none;
  }
`;

const Spacer = styled.div`
  flex: 1;
`;

const LeftBar = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
  align-items: center;
  justify-content: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const NavLink = styled.li`
  display: flex;
  justify-content: bottom;
  padding: 5px 15px;

  text-transform: ${(prop) => (prop.uppercase ? "uppercase" : "")};
`;

const AccountIcon = styled(AccountBox)`
  width: 30px;
  height: 30px;
`;
