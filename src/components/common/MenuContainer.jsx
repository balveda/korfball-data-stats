import styled from "styled-components";

const MenuContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: ${(props) =>
    props.showBackground ? props.theme.colours.menuBackground : ""};
  border-bottom: ${(props) =>
    props.showBorderBottom
      ? `1px solid ${props.theme.colours.whiteOpacity35}`
      : ""};
  margin-left: ${(props) => (!props.shrink ? "" : "auto")};
`;

export default MenuContainer;
