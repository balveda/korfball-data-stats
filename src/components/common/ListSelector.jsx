import React, { useState, useRef } from "react";
import styled from "styled-components";
import Downshift from "downshift";
import { matchSorter } from "match-sorter";

import useKeyboard from "../../hooks/useKeyboard";
import useOnClickOutside from "../../hooks/onClickOutside";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { Close as CloseIcon } from "@styled-icons/material/Close";

import SpriteIcon from "./SpriteIcon";
import CustomScrollContainer from "./CustomScrollContainer";

const ListSelector = ({
  items,
  itemKey,
  valueKey,
  width,
  placeholder,
  onChange,
  teams,
}) => {
  const containerRef = useRef();
  const [isOpen, setIsOpen] = useState(false);
  const [itemsToShow, setItemsToShow] = useState([]);

  const itemToString = (i) => {
    return i ? i[valueKey] : "";
  };

  const getItemsToShow = (value) => {
    const showItems = value
      ? matchSorter(items, value, {
          keys: [valueKey],
        })
      : items;
    return showItems;
  };

  const onKeyDown = (event) => {
    if (event.code === "Escape") {
      setIsOpen(false);
    }
  };

  const handleStateChange = (changes, downshiftState) => {
    if (Object.prototype.hasOwnProperty.call(changes, "isOpen")) {
      const newIsOpen =
        changes.type === Downshift.stateChangeTypes.mouseUp
          ? isOpen
          : changes.isOpen;
      setIsOpen(newIsOpen);
      if (newIsOpen) {
        setItemsToShow(getItemsToShow(downshiftState.inputValue));
      }
    } else if (Object.prototype.hasOwnProperty.call(changes, "inputValue")) {
      setItemsToShow(getItemsToShow(downshiftState.inputValue));
    }
  };

  useKeyboard(onKeyDown);
  useOnClickOutside(containerRef, () => setIsOpen(false));

  const forceHeight = items.length * 50 < 400 ? items.length * 50 : 400;

  return (
    <Container width={width} ref={containerRef}>
      <Downshift
        itemToString={itemToString}
        onStateChange={handleStateChange}
        items={itemsToShow}
        isOpen={isOpen}
        onChange={onChange}
      >
        {({
          getInputProps,
          getToggleButtonProps,
          getItemProps,
          isOpen,
          clearSelection,
          selectedItem,
          highlightedIndex,
        }) => (
          <div style={{ width: "100%", position: "relative" }}>
            <InputDiv>
              <Input
                {...getInputProps({
                  isOpen,
                  placeholder: placeholder,
                  autoFocus: false,
                })}
              />
              {selectedItem ? (
                <IconWrapper
                  size={25}
                  onClick={clearSelection}
                  aria-label="clear selection"
                >
                  <CloseIcon />
                </IconWrapper>
              ) : (
                <IconWrapper size={25} {...getToggleButtonProps()}>
                  {isOpen ? <LessIcon /> : <MoreIcon />}
                </IconWrapper>
              )}
            </InputDiv>
            {!isOpen ? null : (
              <ListDiv width={width}>
                <CustomScrollContainer
                  forceHeight={forceHeight}
                  noScroll={false}
                >
                  {itemsToShow.map((item, index) => (
                    <ItemRow
                      key={item[itemKey]}
                      accent={index % 2 === 0}
                      {...getItemProps({
                        item,
                        index,
                        isActive: highlightedIndex === index,
                        isSelected: selectedItem === item,
                      })}
                    >
                      {item.wkCloneTeamIds &&
                        item.wkCloneTeamIds.map((wkTeamId, index) => {
                          const team = teams.find(
                            (t) => t.wkTeamId === wkTeamId
                          );
                          return (
                            <LogoWrapper
                              key={`${item.uniquePlayerId}-${wkTeamId}-${index}`}
                            >
                              <SpriteIcon item={team} height={18} />
                            </LogoWrapper>
                          );
                        })}
                      {item.logoType && (
                        <LogoWrapper key={`${item[itemKey]}`}>
                          <SpriteIcon item={item} height={18} />
                        </LogoWrapper>
                      )}

                      {itemToString(item)}
                    </ItemRow>
                  ))}
                </CustomScrollContainer>
              </ListDiv>
            )}
          </div>
        )}
      </Downshift>
    </Container>
  );
};

export default ListSelector;

const Container = styled.div`
  display: flex;

  width: ${(props) => (props.width ? `${props.width}px` : "100%")};
  max-width: 100%;
`;

const LogoWrapper = styled.div`
  display: flex;
  height: ${(props) => props.width}px;
  width: ${(props) => props.width}px;
  margin: 10px;
  margin-left: ${(props) => (props.noLeftMargin ? 0 : "10px")};
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

const InputDiv = styled.div`
  display: flex;
  align-items: center;
  position: relative;
  width: 100%;
  height: 30px;
`;

const ListDiv = styled.div`
  display: flex;
  flex-direction: column;
  position: absolute;
  top: 30px;
  left: 0;
  width: ${(props) => props.width}px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity10};
  border-top: 0;
  z-index: 10000;
  background-color: ${(props) => props.theme.colours.mainBackground};
  ${"" /* max-height: 50vh; */}
  overflow-y: hidden;
`;

const ItemRow = styled.div`
  display: flex;
  cursor: pointer;
  align-items: center;
  padding: 5px;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) =>
    props.isActive
      ? props.theme.colours.white
      : props.theme.colours.mainColour};
`;

const Input = styled.input`
  display: flex;
  justify-content: center;
  flex-direction: column;
  height: 100%;
  width: 100%;
  padding: 8px;
  outline: none;
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainBackground};
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  &:focus {
    border-color: ${(props) => props.theme.colours.lightGray};
  }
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
