import React, { useState, useRef, useLayoutEffect } from "react";
import styled from "styled-components";
import { Scrollbars } from "react-custom-scrollbars-2";

const CustomScrollContainer = ({
  children,
  noScroll = true,
  forceHeight,
  scrollTo,
  ...rest
}) => {
  const wrapperRef = useRef(null);
  const scrollbarsRef = useRef(null);
  const [wrapperHeight, setWrapperHeight] = useState(0);

  useLayoutEffect(() => {
    setWrapperHeight(wrapperRef.current.clientHeight);

    if (scrollTo && scrollbarsRef.current) {
      scrollbarsRef.current.scrollTop(scrollTo);
    }
  }, [scrollTo]);

  return (
    <Container ref={wrapperRef} forceHeight={forceHeight} {...rest}>
      {!noScroll ? (
        <Scrollbars
          style={{
            width: "100%",
            minHeight: wrapperHeight,
          }}
          ref={scrollbarsRef}
          renderThumbVertical={(props) => (
            <div
              {...props}
              style={{ backgroundColor: "rgba(255, 255, 255, 0.4)" }}
            />
          )}
        >
          {children}
        </Scrollbars>
      ) : (
        <ChildrenWrapper>{children}</ChildrenWrapper>
      )}
    </Container>
  );
};

export default CustomScrollContainer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: ${(props) => (props.forceHeight ? `${props.forceHeight}px` : "100%")};
  flex-grow: 1;
  width: 100%;
  ${"" /* border: 1px solid pink; */}
`;

const ChildrenWrapper = styled.div`
  display: flex;
  flex-direction: column;
`;
