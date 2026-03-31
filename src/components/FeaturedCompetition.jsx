import React, { useRef } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import useResizeObserver from "../hooks/useResizeObserver";

import CompetitionHeader from "./common/CompetitionHeader";
import UpcomingCompetitionText from "./common/UpcomingCompetitionText";

const FeaturedCompetition = ({ competition }) => {
  const containerRef = useRef();
  const dimensionsRef = useRef();
  dimensionsRef.current = useResizeObserver(containerRef);

  const dimensions = dimensionsRef.current;
  const containerWidth = dimensions ? dimensions.width : 0;
  const height = ((380 + 40) * 1000) / containerWidth;

  return (
    <Container ref={containerRef}>
      {!competition && <FeaturedCompetitionWrapper height={height} />}
      {competition && (
        <FeaturedCompetitionWrapper
          to={`/competition/${competition.competitionId}`}
          style={{ textDecoration: "none" }}
        >
          <CompetitionTitle
            colour={competition.colour}
            textColour={competition.textColour}
          >
            <CompetitionHeader competition={competition} noLink={true} />
            <UpcomingCompetitionText competition={competition} />
          </CompetitionTitle>
          <FeaturedImageWrapper
            aspectRatio={
              competition.featuredImageWidth
                ? `${competition.featuredImageWidth} / ${competition.featuredImageHeight}`
                : null
            }
          >
            <Image
              src={`${
                competition.featuredImage.substring(0, 5) === "https"
                  ? competition.featuredImage
                  : `https://korfdata.s3.eu-central-1.amazonaws.com${competition.featuredImage}`
              }`}
            />
          </FeaturedImageWrapper>
        </FeaturedCompetitionWrapper>
      )}
    </Container>
  );
};

export default FeaturedCompetition;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100px;
`;

const FeaturedCompetitionWrapper = styled(Link)`
  display: flex;
  flex-direction: column;
  text-align: center;
  width: 100%;
  text-decoration: none;
  margin-bottom: 20px;
  height: ${(props) => (props.height ? `${props.height}px` : "auto")};
`;

const CompetitionTitle = styled.div`
  display: flex;
  text-align: center;
  width: 100%;
  font-weight: 600;
  user-select: none;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  text-decoration: none;
  &:hover {
    text-decoration: none;
  }
`;

const FeaturedImageWrapper = styled.div`
  display: flex;
  width: 100%;
  aspect-ratio: ${(props) => (props.aspectRatio ? props.aspectRatio : null)};
`;

const Image = styled.img`
  display: flex;
  flex-direction: column;
  width: 100%;
  aspect-ratio: ${(props) => (props.aspectRatio ? props.aspectRatio : null)};
`;
