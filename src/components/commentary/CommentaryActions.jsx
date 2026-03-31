import React, { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';

import { useUiState } from '../../context/UiContext';

import { List as ListIcon } from '@styled-icons/material/List';
import { FilterList as FilterIcon } from '@styled-icons/material/FilterList';
import { Logout as SubOutIcon } from '@styled-icons/material/Logout';

import SpriteIcon from '../common/SpriteIcon';

import CustomIcon from '../common/CustomIcon';
import { CardToken } from '../common/Tokens';
import CommentaryActionFactoidsList from './CommentaryFactoidsList';
import {
  SET_FILTER_VIEW,
  SET_FILTER_TEAMID,
} from '../../hooks/commentary/commentaryActionsTypes';
import {
  getPlayersForActionRow,
  getFactoids,
} from 'utils/createCommentaryFunctions';
import IconWrapper from '../common/IconWrapper';

const CommentaryActions = ({
  match,
  players,
  teams,
  actions,
  commentaryActionsFilter,
  dispatchCommentaryActionsFilter,
  showFullScreen,
  commentaryData,
  handleShowPlayer,
}) => {
  console.log(actions.filter((a) => a.error).map((a) => a.error));
  const { showTeamLogos, showTeamColours } = commentaryData;
  const uiState = useUiState();
  const [showFactoidsActions, setShowFactoidsActions] = useState([]);
  const styleObject = uiState.commentaryStyles[0];
  const topSectionRef = useRef();
  const [bottomSectionHeight, setBottomSectionHeight] = useState(0);
  const areTeamsReversed = match.homeTeamId === teams[1].teamId;

  const { filterView, filterTeamId } = commentaryActionsFilter;
  useEffect(() => {
    if (!bottomSectionHeight) {
      setBottomSectionHeight(
        topSectionRef?.current
          ? uiState.windowHeight -
              topSectionRef.current.getBoundingClientRect().height -
              (showFullScreen ? 20 : 120)
          : 0,
      );
    }
  }, [bottomSectionHeight, showFullScreen, uiState.windowHeight]);

  const handleFilterViewClick = ({ newFilterView }) => {
    dispatchCommentaryActionsFilter({
      type: SET_FILTER_VIEW,
      payload: { filterView: newFilterView },
    });
  };

  const handleFilterTeamIdClick = (teamId) => {
    dispatchCommentaryActionsFilter({
      type: SET_FILTER_TEAMID,
      payload: { filterTeamId: filterTeamId === teamId ? null : teamId },
    });
  };

  const handleShowFactoids = ({ wkActionIndex }) => {
    const action = actions.find((a) => a.wkActionIndex === wkActionIndex);
    if (showFactoidsActions.find((a) => a.wkActionIndex === wkActionIndex)) {
      setShowFactoidsActions((previousActions) => [
        ...previousActions.filter((a) => a.wkActionIndex !== wkActionIndex),
      ]);
    } else {
      setShowFactoidsActions((previousActions) => [...previousActions, action]);
    }
  };

  return (
    <Container showFullScreen={showFullScreen}>
      <TopSection ref={topSectionRef}>
        <MenuRow>
          <ActionsFilterSection>
            <FilterIcon size={22} />
            <MetaButton
              onClick={() => handleFilterViewClick({ newFilterView: 'goals' })}
              active={filterView === 'goals'}
            >
              <CustomIcon iconType="ball" size={22} />
              <ButtonText>Goals</ButtonText>
            </MetaButton>
            <MetaButton
              onClick={() => handleFilterViewClick({ newFilterView: 'subs' })}
              active={filterView === 'subs'}
            >
              <CustomIcon iconType="teamWork" size={22} />
              <ButtonText>Substitutions</ButtonText>
            </MetaButton>
            <MetaButton
              onClick={() => handleFilterViewClick({ newFilterView: 'all' })}
              active={filterView === 'all'}
            >
              <IconWrapper size={22}>
                <ListIcon />
              </IconWrapper>

              <ButtonText>All</ButtonText>
            </MetaButton>
          </ActionsFilterSection>
          <TeamsFilterSection>
            <FilterIcon height={22} />
            {teams.map((team) => {
              return (
                <MetaButton
                  key={team.teamId}
                  onClick={() => handleFilterTeamIdClick(team.teamId)}
                  active={!filterTeamId || filterTeamId === team.teamId}
                  backgroundColour={team[styleObject.teamBackground]}
                  textColour={team[styleObject.teamText]}
                >
                  {showTeamLogos && <SpriteIcon item={team} height={14} />}
                  <TeamName>{team.teamName}</TeamName>
                </MetaButton>
              );
            })}
          </TeamsFilterSection>
        </MenuRow>
      </TopSection>
      <ActionsWrapper>
        {[...actions]
          .filter((action) => {
            return action.type;
          })
          .filter((action) => {
            if (filterView === 'all') {
              return true;
            }
            if (filterView === 'goals' && action.goal) {
              return true;
            }
            if (filterView === 'subs' && action.type === 'substitution') {
              return true;
            }
            return false;
          })
          .filter((action) => {
            if (filterTeamId) {
              return (
                action.teamId === filterTeamId ||
                action.substitutionTeamId === filterTeamId
              );
            } else {
              return true;
            }
          })
          .reverse()
          .map((action, index) => {
            const { scoringPlayer, subInPlayer, subOutPlayer, cardPlayer } =
              getPlayersForActionRow({
                action,
                actions: actions.filter(
                  (a) => a.wkActionIndex <= action.wkActionIndex,
                ),
                players,
                match,
                teams,
              });
            const factoids = getFactoids({
              actions: actions.filter(
                (a) => a.wkActionIndex <= action.wkActionIndex,
              ),
              action,
              players,
              match,
              teams,
            });
            return (
              <ActionWrapper key={action.actionId}>
                <ActionRow
                  accent={index % 2 === 0}
                  onClick={() =>
                    handleShowFactoids({ wkActionIndex: action.wkActionIndex })
                  }
                >
                  <MatchTime>{`${action.time}`}</MatchTime>

                  {action.type === 'comment' && (
                    <CommentLabel>{action.comment}</CommentLabel>
                  )}
                  {action.type === 'card' && (
                    <>
                      <CustomIcon
                        iconType="giveCard"
                        size={30}
                        fill={action.color}
                      />
                      <CardToken action={{ cardType: action.color }} />
                      {cardPlayer && (
                        <PlayerToken
                          teams={teams}
                          player={cardPlayer}
                          height={18}
                          styleObject={styleObject}
                          showTeamLogos={showTeamLogos}
                          showTeamColours={showTeamColours}
                        />
                      )}
                    </>
                  )}
                  {action.type === 'score' && (
                    <>
                      <ActionType>GOAL:</ActionType>
                      <PlayerToken
                        teams={teams}
                        player={scoringPlayer}
                        height={18}
                        styleObject={styleObject}
                        action={action}
                        showTeamLogos={showTeamLogos}
                        showTeamColours={showTeamColours}
                      />
                      <InlineFactoidsWrapper>
                        {scoringPlayer &&
                          factoids
                            .filter(
                              (f) => f.playerType === 'scoring' && f.showInline,
                            )
                            .map((factoid) => {
                              return (
                                <FactoidText
                                  key={`${factoid.factoidId}-${factoid.playerType}`}
                                >
                                  {factoid.text}
                                </FactoidText>
                              );
                            })}
                      </InlineFactoidsWrapper>
                    </>
                  )}
                  {action.type === 'substitution' && (
                    <SubsSection>
                      {subInPlayer && (
                        <SubSection>
                          <IconWrapper size={30}>
                            <SubOutIcon />
                          </IconWrapper>

                          <InWrapper>In:</InWrapper>
                          <PlayerToken
                            teams={teams}
                            player={subInPlayer}
                            height={18}
                            styleObject={styleObject}
                            showTeamLogos={showTeamLogos}
                            showTeamColours={showTeamColours}
                          />
                          <InlineFactoidsWrapper>
                            {subInPlayer &&
                              factoids
                                .filter((f) => f.playerType === 'subIn')
                                .map((factoid) => {
                                  return (
                                    <FactoidText
                                      key={`${factoid.factoidId}-${factoid.playerType}`}
                                    >
                                      {factoid.text}
                                    </FactoidText>
                                  );
                                })}
                          </InlineFactoidsWrapper>
                        </SubSection>
                      )}
                      {subOutPlayer && (
                        <SubSection>
                          <IconWrapper size={30}>
                            <SubInIcon />
                          </IconWrapper>
                          <InWrapper>Out:</InWrapper>
                          <PlayerToken
                            teams={teams}
                            player={subOutPlayer}
                            height={18}
                            styleObject={styleObject}
                            showTeamLogos={showTeamLogos}
                            showTeamColours={showTeamColours}
                          />
                          <InlineFactoidsWrapper>
                            {subOutPlayer &&
                              factoids
                                .filter((f) => f.playerType === 'subOut')
                                .map((factoid) => {
                                  return (
                                    <FactoidText
                                      key={`${factoid.factoidId}-${factoid.playerType}`}
                                    >
                                      {factoid.text}
                                    </FactoidText>
                                  );
                                })}
                          </InlineFactoidsWrapper>
                        </SubSection>
                      )}
                    </SubsSection>
                  )}
                  <ScoreSection>
                    {areTeamsReversed
                      ? `${action.awayScore}-${action.homeScore}`
                      : `${action.homeScore}-${action.awayScore}`}
                  </ScoreSection>
                </ActionRow>
                {action.error && (
                  <ActionRow>
                    <CustomIcon
                      iconType="communication"
                      color="red"
                      size={30}
                    />
                    <CommentLabel>{action.error}</CommentLabel>
                  </ActionRow>
                )}
                {showFactoidsActions
                  .map((a) => a.wkActionIndex)
                  .includes(action.wkActionIndex) && (
                  <CommentaryActionFactoidsList
                    actions={actions.filter(
                      (a) => a.wkActionIndex <= action.wkActionIndex,
                    )}
                    displayAction={action}
                    players={players}
                    teams={teams}
                    commentaryData={commentaryData}
                    match={match}
                    handleShowPlayer={handleShowPlayer}
                    showNotificationHeader={false}
                    showNotificationColours={false}
                    factoids={factoids}
                  />
                )}
              </ActionWrapper>
            );
          })}

        {actions.length === 0 && <ActionRow faded> </ActionRow>}
      </ActionsWrapper>
    </Container>
  );
};

export default CommentaryActions;

const PlayerToken = ({
  player,
  teams,
  height,
  styleObject,
  showTeamLogos,
  showTeamColours,
  marginRight,
}) => {
  if (!player) return null;
  const team = teams.find((t) => t.teamId === player.teamId);
  return (
    <PlayerWrapper marginRight={marginRight ? `${marginRight}px` : 'auto'}>
      {showTeamLogos && (
        <LogoWrapper width={40}>
          <SpriteIcon item={team} height={height} />
        </LogoWrapper>
      )}
      {!!player.shirtInteger && (
        <ShirtNumber
          backgroundColour={
            showTeamColours ? team[styleObject.shirtNumberBackground] : null
          }
          textColour={
            showTeamColours ? team[styleObject.shirtNumberText] : null
          }
        >
          {player.shirtInteger}
        </ShirtNumber>
      )}
      <PlayerName>{player.playerName}</PlayerName>
    </PlayerWrapper>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 10px;
  background-color: ${(props) => props.theme.colours.buttonBackground};
`;

const FactoidText = styled.div`
  display: flex;
  padding: 0 5px;
`;

const InlineFactoidsWrapper = styled.div`
  display: none;
  align-items: center;
  margin: 0 5px 0 auto;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const TopSection = styled.div`
  display: flex;
  flex-direction: column;
`;

const ActionsWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
`;

const ActionWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
`;

const TeamsFilterSection = styled.div`
  display: flex;
  margin: 0 0;
  padding: 3px 0;
  align-items: center;
  flex-wrap: wrap;
  @media (${(props) => props.theme.device.tablet}) {
    margin: 0 20px;
  }
`;

const ActionsFilterSection = styled.div`
  display: flex;
  margin: 0 0;
  padding: 3px 0;
  align-items: center;
  flex-wrap: wrap;
  @media (${(props) => props.theme.device.tablet}) {
    margin: 0 5px;
  }
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  margin: 2px 0 2px 5px;
  white-space: nowrap;
`;

const ActionType = styled.div`
  display: flex;
  padding: 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  opacity: 0.8;
`;

const InWrapper = styled.div`
  display: flex;
  width: 25px;
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  padding: 0 3px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : `1px solid ${props.theme.commentary.colours.buttonBorderInactive}`};
  user-select: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin: 2px;
  text-decoration: none;
  width: ${(props) => (props.width ? props.width : null)};
`;

const MenuRow = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  border-bottom: 1px solid
    ${(props) => props.theme.commentary.colours.modalDivider};
  user-select: none;
  padding: 5px 0;
  flex-wrap: wrap;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const MatchTime = styled.div`
  display: flex;
  width: 30px;
  justify-content: right;
  padding-right: 5px;
`;

const SubsSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-left: 1px solid
    ${(props) => props.theme.commentary.colours.whiteOpacity20};
  margin-right: auto;
  overflow: hidden;
`;

const SubSection = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  align-items: center;
  padding-left: 4px;
`;

const PlayerName = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  ${'' /* white-space: nowrap; */}
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
`;

const ShirtNumber = styled.div`
  display: flex;
  justify-content: center;
  margin: 0 5px;
  width: 24px;
  justify-content: center;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  padding: 0 3px;
  border-radius: 3px;
`;

const ActionRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  cursor: pointer;
  margin: 0;
  padding: 2px 10px 2px 5px;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const LogoWrapper = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: nowrap;
  color: ${(props) => props.textColour};
  padding: 5px 0 5px 5px;
  margin-right: ${(props) => props.marginRight};
`;

const CommentLabel = styled.div`
  display: flex;
  padding: 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  opacity: 0.8;
  margin-right: auto;
`;

const ScoreSection = styled.div`
  display: flex;
  width: 80px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  justify-content: right;
  align-content: flex-end;
`;

const SubInIcon = styled(SubOutIcon)`
  transform: rotate(180deg);
`;
