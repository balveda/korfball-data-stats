import React from "react";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";

import { useUiState, useDispatchUiState } from "../context/UiContext";

import MultipleMatchCharts from "./MultipleMatchCharts";
import ShotsMap from "./ShotsMap";
import SpriteIcon from "./common/SpriteIcon";

import { SET_SELECTED_SUB_TAB_FILTER } from "../context/uiStateTypes";

const TeamsTokens = ({ teams }) => {
  return (
    <TokensSection>
      {teams.map((team) => {
        return (
          <TeamFilterWrapper
            colour={team.colour}
            key={team.teamId}
            textColour={team.textColour}
          >
            <SpriteIcon item={team} height={14} />
            <Text>{team.teamName}</Text>
          </TeamFilterWrapper>
        );
      })}
    </TokensSection>
  );
};

const MatchCharts = ({
  teams,
  actions,
  chartMinWidth,
  match,
  fullWidth,
  players,
  allowPlayFromShot,
  videoState,
  handleSeekTo,
  noScroll,
  showHeader = true,
  dataType = "capturedData",
}) => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const { tabs } = uiState;
  const statsTab = tabs.find((tab) => tab.tabId === "stats");
  const chartsTab = statsTab.subTabs.find((tab) => tab.subTabId === "charts");
  const currentFilter = chartsTab.activeSubTabFilter;
  if (currentFilter === "shotsMap" && !match.shotLocationsSet) {
    dispatchUiState({
      type: SET_SELECTED_SUB_TAB_FILTER,
      payload: {
        tabId: "stats",
        subTabId: "charts",
        activeSubTabFilter: chartsTab.subTabFilters[0],
      },
    });
  }

  const displayTabs = chartsTab.subTabFilters.filter((f) =>
    f === "shotsMap" ? match.shotLocationsSet : true
  );

  return (
    <Container>
      {showHeader && (
        <Header borderBottom>
          {displayTabs.length > 1 &&
            displayTabs.map((filter, index) => {
              return (
                <FilterItem
                  key={filter}
                  active={filter === currentFilter}
                  onClick={() =>
                    dispatchUiState({
                      type: SET_SELECTED_SUB_TAB_FILTER,
                      payload: {
                        tabId: "stats",
                        subTabId: "charts",
                        activeSubTabFilter: filter,
                      },
                    })
                  }
                >
                  {chartsTab.filterLabels[index]}
                </FilterItem>
              );
            })}
          {displayTabs.length === 1 && <HeaderText>Match charts</HeaderText>}
        </Header>
      )}
      {currentFilter === "multiple" && (
        <Row>
          <TeamsTokens teams={teams} />
        </Row>
      )}
      {currentFilter === "multiple" && (
        <MultipleMatchCharts
          actions={actions}
          teams={teams}
          chartMinWidth={chartMinWidth}
          noScroll={noScroll}
          dataType={dataType}
        />
      )}
      {currentFilter === "shotsMap" && match.shotLocationsSet && (
        <ShotsMap
          shotActions={actions.filter((a) => a.shot)}
          teams={teams}
          windowWidth={uiState.windowWidth}
          match={match}
          fullWidth={fullWidth}
          players={players}
          allowPlayFromShot={allowPlayFromShot}
          videoState={videoState}
          handleSeekTo={handleSeekTo}
        />
      )}
      {actions.length === 0 && (
        <CentreWrapper>
          <Audio
            height="100"
            width="100"
            color="#4fa94d"
            ariaLabel="audio-loading"
            wrapperStyle={{}}
            wrapperClass="wrapper-class"
            visible={true}
          />
        </CentreWrapper>
      )}
    </Container>
  );
};

export default MatchCharts;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const Header = styled.div`
  display: flex;
  flex-direction: row;
  padding: 10px;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  background-color: ${(props) =>
    props.accent ? props.theme.colours.panelRowBackgroundAccent : ""};
  align-items: center;
  border-bottom: ${(props) =>
    props.borderBottom
      ? `1px solid ${props.theme.colours.whiteOpacity20}`
      : ""};
  opacity: ${(props) => (props.fade ? 0.5 : 1)};
  min-height: 50px;
  height: 50px;
`;

const FilterItem = styled.div`
  display: flex;
  text-align: center;
  align-content: center;
  justify-content: center;
  font-size: 14px;
  user-select: none;
  margin: 0 10px;
  border-bottom: ${(props) =>
    props.active ? `2px solid ${props.theme.colours.whiteOpacity60}` : ""};
  cursor: ${(props) => (props.active ? "default" : "pointer")};
  color: ${(props) =>
    props.active
      ? props.theme.colours.tabHeaderColourActive
      : props.theme.colours.tabHeaderColour};
  &:hover {
    color: ${(props) =>
      props.active
        ? props.theme.colours.tabHeadedColourActive
        : props.theme.colours.tabHeaderColourHover};
    border-bottom: ${(props) =>
      props.active
        ? `2px solid ${props.theme.colours.whiteOpacity60}`
        : `2px solid ${props.theme.colours.whiteOpacity20}`};
  }
`;

const HeaderText = styled.div`
  display: flex;
  font-size: 22px;
  width: 180px;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
`;

const TokensSection = styled.div`
  display: flex;
  margin-left: ${(props) => (props.alwaysRight ? "auto" : 0)};
  @media (min-width: 500px) {
    margin-left: ${(props) => (props.alwaysRight ? "auto" : 0)};
  }
  padding: 10px 5px;
`;

const Text = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  user-select: none;
`;

const TeamFilterWrapper = styled.div`
  display: flex;
  flex-direction: row;
  border: 1px solid ${(props) => props.theme.colours.blackOpacity20};
  border-radius: 3px;
  margin-right: 5px;
  margin-left: 5px;
  padding: 1px;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  align-items: center;
`;
