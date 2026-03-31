import styled from "styled-components";

const NavigateItem = styled.div`
  display: none;
  align-items: center;
  text-align: center;
  height: 30px;
  width: 30px;
  border-radius: 15px;
  margin-left: ${(props) => (props.left ? "auto" : 0)};
  margin-right: ${(props) => (props.right ? "auto" : 0)};
  padding: 5px;
  background-color: ${(props) => props.theme.colours.buttonBackground};
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  color: ${(props) => props.theme.colours.mainColour};
  font-size: 42px;
  cursor: pointer;
  &:hover {
    background-color: ${(props) => props.theme.colours.darkAccentBackground};
  }
  transition: all 0.2s;
  @media (min-width: 768px) {
    display: flex;
    flex-direction: column;
  }
`;

export default NavigateItem;
