import React, { useState, useLayoutEffect, useRef } from "react";
import styled from "styled-components";

import PitchDivision from "./PitchDivision";
import KorfPitchHeatMap from "./KorfPitchHeatMap";

import PanelRow from "./common/PanelRow";
import SpriteIcon from "./common/SpriteIcon";

const ShotsMap = ({
  teams,
  shotActions,
  match,
  fullWidth,
  hideTeamsFilter,
  players,
  handleSeekTo,
  videoState,
  allowPlayFromShot,
  windowWidth,
}) => {
  const chartWrapperRef = useRef();
  const [filterTeamId, setFilterTeamId] = useState();
  const [shotOutcome, setShotOutcome] = useState("all");
  const [pitchSize, setPitchSize] = useState(null);
  const shotOutcomes = ["goal", "hit", "missed", "blocked", "defended"];
  const [activeShotOutcomes, setActiveShotOutcomes] = useState(shotOutcomes);
  const retentionOutcomes = ["retained", "lost"];
  const [activeRetentionOutcomes, setActiveRetentionOutcomes] =
    useState(retentionOutcomes);
  const shotTypes = [
    { type: "open", label: "open", active: true },
    { type: "freePass", label: "free pass", active: true },
    { type: "penalty", label: "penalty", active: true },
  ];

  const [shotTypeFilters, setShotTypeFilters] = useState(shotTypes);
  const activeShotTypes = shotTypeFilters
    .filter((t) => t.active)
    .map((t) => t.type);

  const shots = shotActions.filter(
    (a) =>
      a.shot &&
      (!filterTeamId || a.attackTeamId === filterTeamId) &&
      activeShotTypes.includes(a.shotType) &&
      activeShotOutcomes.includes(a.shotOutcome) &&
      activeRetentionOutcomes.includes(a.shotPossessionFinal)
  );

  const handleChangeShotTypeFilters = (filter) => {
    const activeShotTypeFilters = shotTypeFilters.filter((f) => f.active);
    if (
      activeShotTypeFilters.length === 1 &&
      activeShotTypeFilters.find((f) => f.type === filter)
    ) {
      setShotTypeFilters(
        shotTypeFilters.map((s) => {
          s.active = true;
          return s;
        })
      );
    } else {
      setShotTypeFilters(
        shotTypeFilters.map((t) => {
          if (t.type === filter) {
            t.active = !t.active;
          }
          return t;
        })
      );
    }
  };

  const handleSetShotOutcome = (shotOutcome) => {
    setShotOutcome(shotOutcome);
    switch (shotOutcome) {
      case "all":
        setActiveShotOutcomes(shotOutcomes);
        break;
      case "goals":
        setActiveShotOutcomes(["goal"]);
        break;
      case "misses":
        setActiveShotOutcomes([...shotOutcomes.filter((s) => s !== "goal")]);
        break;
      default:
    }
  };

  const handleChangeRetentionOutcomes = (filter) => {
    if (
      activeRetentionOutcomes.length === 1 &&
      activeRetentionOutcomes.includes(filter)
    ) {
      setActiveRetentionOutcomes(retentionOutcomes);
    } else {
      const newRetentionOutcomes = [
        ...retentionOutcomes.filter((retentionOutcome) => {
          if (filter === retentionOutcome) {
            return !activeRetentionOutcomes.includes(filter);
          } else {
            return activeRetentionOutcomes.includes(filter);
          }
        }),
      ];
      setActiveRetentionOutcomes(newRetentionOutcomes);
    }
  };

  useLayoutEffect(() => {
    if (chartWrapperRef.current) {
      setPitchSize(chartWrapperRef.current.getBoundingClientRect().width);
    }
  }, [windowWidth]);
  return (
    <Container fullWidth={fullWidth}>
      <FiltersSection>
        <FilterRow>
          <FilterSection alwaysRight={false}>
            <Select
              value={shotOutcome}
              onChange={(event) => handleSetShotOutcome(event.target.value)}
            >
              <option value="all">goals and misses</option>
              <option value="goals">goals only</option>
              <option value="misses">misses only</option>
            </Select>
          </FilterSection>
        </FilterRow>
        <FilterRow>
          {!hideTeamsFilter && (
            <FilterSection>
              {teams.map((team) => {
                return (
                  <TeamFilterWrapper
                    active={!filterTeamId || filterTeamId === team.teamId}
                    colour={team.colour}
                    onClick={() =>
                      setFilterTeamId(
                        filterTeamId && filterTeamId === team.teamId
                          ? null
                          : team.teamId
                      )
                    }
                    key={team.teamId}
                  >
                    <SpriteIcon item={team} height={22} />

                    <Text>{team.teamName}</Text>
                  </TeamFilterWrapper>
                );
              })}
            </FilterSection>
          )}
        </FilterRow>

        <FilterSection right>
          {shotTypeFilters.map((shotTypeFilter) => {
            const numberofShots = shotActions
              .filter((s) => !filterTeamId || s.attackTeamId === filterTeamId)
              .filter((s) => activeShotOutcomes.includes(s.shotOutcome))
              .reduce((acc, val) => {
                return shotTypeFilter.type === "open"
                  ? !["freePass", "penalty"].includes(val.shotType)
                    ? acc + 1
                    : acc
                  : val.shotType === shotTypeFilter.type
                  ? acc + 1
                  : acc;
              }, 0);
            return (
              <FilterButton
                key={shotTypeFilter.type}
                active={shotTypeFilter.active}
                clickable
                onClick={() => handleChangeShotTypeFilters(shotTypeFilter.type)}
              >{`${shotTypeFilter.label} - ${numberofShots}`}</FilterButton>
            );
          })}
        </FilterSection>
        <FilterSection right>
          {retentionOutcomes.map((retentionOutcome) => {
            const numberOfShots = shotActions
              .filter((s) => !filterTeamId || s.attackTeamId === filterTeamId)
              .filter((s) => activeShotTypes.includes(s.shotType))
              .filter((s) => activeShotOutcomes.includes(s.shotOutcome))
              .reduce((acc, val) => {
                return val.shotPossessionFinal === retentionOutcome
                  ? acc + 1
                  : acc;
              }, 0);
            return (
              <FilterButton
                key={retentionOutcome}
                clickable
                active={
                  activeRetentionOutcomes.includes(retentionOutcome) &&
                  numberOfShots
                }
                onClick={() => {
                  if (numberOfShots) {
                    handleChangeRetentionOutcomes(retentionOutcome);
                  }
                }}
              >{`${retentionOutcome} - ${numberOfShots}`}</FilterButton>
            );
          })}
        </FilterSection>
      </FiltersSection>
      <ChartsWrapper ref={chartWrapperRef}>
        <PitchDivision pitchSize={pitchSize} pitchColour={match.pitchColour} />
        <KorfPitchHeatMap
          shots={shots}
          teams={teams}
          pitchSize={pitchSize}
          players={players}
          videoState={videoState}
          allowPlayFromShot={allowPlayFromShot}
          handleSeekTo={handleSeekTo}
        />
      </ChartsWrapper>
      <NoteText>
        Note: This shot map is an experimental feature and is only available on
        a limited number of matches. Shot locations are estimated from video.
      </NoteText>
    </Container>
  );
};

export default ShotsMap;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  ${
    "" /* background-color: ${(props) => props.theme.colours.navbarBackground}; */
  }
  border-radius: 5px;
  ${
    "" /* padding: ${(props) => (props.fullWidth ? "5px 10px" : "5px 100px")}; */
  }
`;

const Select = styled.select`
  background-color: ${(props) => props.theme.colours.inputBackground};
  text-align: left;
  text-align-last: left;
  cursor: pointer;
  width: 200px;
  color: ${(props) => props.theme.colours.mainColour};
  border-radius: 3px;
  font-size: 22px;
  max-width: 100%;
  option {
    text-align: left;
    background-color: ${(props) => props.theme.colours.inputBackground};
    color: ${(props) => props.theme.colours.mainColour};
    margin-right: 5px;
    display: flex;
    white-space: pre;
    min-height: 20px;
    padding: 0px 2px 1px;
    max-width: 100%;
  }
`;

const FilterRow = styled(PanelRow)`
  padding: 5px 0 5px 5px;
  flex-direction: row;
  align-items: flex-start;
  width: 100%;
`;

const FiltersSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
`;

const FilterSection = styled.div`
  display: flex;
  margin-left: ${(props) => (props.alwaysRight ? "auto" : 0)};
  @media (min-width: 500px) {
    margin-left: ${(props) => (props.alwaysRight ? "auto" : 0)};
  }
`;

const NoteText = styled.div`
  display: flex;
  color: white;
  padding: 5px;
`;

const Text = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  user-select: none;
  color: white;
`;

const TeamFilterWrapper = styled.div`
  display: flex;
  flex-direction: row;
  border: 1px solid ${(props) => props.theme.colours.blackOpacity20};
  opacity: ${(props) => (props.active ? 1 : 0.2)};
  cursor: pointer;
  border-radius: 3px;
  margin-right: 5px;
  padding: 5px;
  background-color: ${(props) => props.colour};
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  }
`;

const FilterButton = styled.div`
  display: flex;
  padding: 4px;
  border-radius: 5px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  &:hover {
    opacity: ${(props) => (props.active ? 1 : 0.4)};
  }
  opacity: ${(props) => (props.active ? 0.95 : 0.2)};
  color: white;
  background: ${(props) =>
    props.colour || props.theme.colours.buttonBackground};
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  width: 120px;
  margin: 5px;
  justify-content: center;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  }
`;

const ChartsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 100%;
  padding: 5px;
  position: relative;
`;
