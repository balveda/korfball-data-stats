import React, { useState, useRef } from "react";
import styled from "styled-components";
import Downshift from "downshift";

import useKeyboard from "../../hooks/useKeyboard";
import useOnClickOutside from "../../hooks/onClickOutside";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

const DropDownSelector = ({
  items,
  itemKey,
  valueKey,
  width,
  placeholder,
  onChange,
  initialItem,
}) => {
  const containerRef = useRef();
  const [isOpen, setIsOpen] = useState(false);
  const [itemsToShow, setItemsToShow] = useState([]);
  const itemToString = (i) => {
    return i ? i[valueKey] : "";
  };

  const handleStateChange = (changes) => {
    if (Object.prototype.hasOwnProperty.call(changes, "isOpen")) {
      const newIsOpen =
        changes.type === Downshift.stateChangeTypes.mouseUp
          ? isOpen
          : changes.isOpen;
      setIsOpen(newIsOpen);
      if (newIsOpen) {
        setItemsToShow(items);
      } else {
        onChange(null);
      }
    } else if (Object.prototype.hasOwnProperty.call(changes, "inputValue")) {
      setItemsToShow(items);
    }
  };

  const onKeyDown = (event) => {
    if (event.code === "Escape") {
      setIsOpen(false);
    }
  };
  useKeyboard(onKeyDown);
  useOnClickOutside(containerRef, () => setIsOpen(false));

  return (
    <Container width={width} ref={containerRef}>
      <Downshift
        itemToString={itemToString}
        onStateChange={handleStateChange}
        items={itemsToShow}
        isOpen={isOpen}
        onChange={onChange}
        initialSelectedItem={initialItem}
      >
        {({
          getToggleButtonProps,
          getItemProps,
          isOpen,
          selectedItem,
          highlightedIndex,
        }) => (
          <div style={{ width: "100%", position: "relative" }}>
            <InputDiv {...getToggleButtonProps()}>
              <CurrentOption faded={isOpen}>
                {selectedItem ? selectedItem[valueKey] : placeholder}
              </CurrentOption>
              <IconWrapper size={25} clickable>
                {isOpen ? <LessIcon /> : <MoreIcon />}
              </IconWrapper>
            </InputDiv>
            {!isOpen ? null : (
              <ListDiv width={width}>
                {itemsToShow.map((item, index) => (
                  <ItemDiv
                    key={`${item[itemKey]}-${placeholder}`}
                    stripe={index % 2 === 0}
                    {...getItemProps({
                      item,
                      index,
                      isActive: highlightedIndex === index,
                      isSelected: selectedItem === item,
                    })}
                  >
                    {itemToString(item)}
                  </ItemDiv>
                ))}
              </ListDiv>
            )}
          </div>
        )}
      </Downshift>
    </Container>
  );
};

export default DropDownSelector;

const Container = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  max-width: 100%;
  color: white;
  border-radius: 5px;
`;

const InputDiv = styled.div`
  display: flex;
  align-items: center;
  position: relative;
  width: 100%;
  height: 30px;
  cursor: pointer;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 1px;
  opacity: 0.8;d
`;

const ListDiv = styled.div`
  display: flex;
  flex-direction: column;
  position: absolute;
  top: 0;
  left: 0;
  width: ${(props) => props.width}px;
  border: 1px solid ${(props) => props.theme.colours.blackOpacity80};
  border-top: 0;
  z-index: 10000;
  background-color: ${(props) => props.theme.colours.menuBackgroundActive};
`;

const ItemDiv = styled.div`
  display: flex;
  cursor: pointer;
  align-items: center;
  background-color: ${(props) =>
    props.isActive
      ? props.theme.colours.blackOpacity80
      : props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) =>
    props.isActive
      ? props.theme.colours.white
      : props.theme.colours.whiteOpacity80};
  padding: 10px;
`;

const CurrentOption = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  height: 100%;
  width: 100%;
  padding: 10px;
  outline: none;
  color: ${(props) => props.theme.colours.white};
  border: 1px solid ${(props) => props.theme.colours.blackOpacity80};
  &:focus {
    border-color: lightgray;
  }
  background-color: ${(props) => props.theme.colours.mainPageBackground};
  opacity: ${(props) => (props.faded ? 0.7 : 1)};
`;

const IconWrapper = styled.div`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  padding: 1px;
  position: absolute;
  right: 3px;
  top: 0px;
  cursor: pointer;
`;
