import React from "react";
import styled from "styled-components";

import { ReactComponent as Shot } from "../../assets/icons/shot.svg";
import { ReactComponent as Ball } from "../../assets/icons/newBallIcon.svg";
import { ReactComponent as Whistle } from "../../assets/icons/whistle.svg";
import { ReactComponent as Steal } from "../../assets/icons/steal.svg";
import { ReactComponent as GiveCard } from "../../assets/icons/giveCard.svg";
import { ReactComponent as Substitution } from "../../assets/icons/substitution.svg";
import { ReactComponent as Male } from "../../assets/icons/male.svg";
import { ReactComponent as Female } from "../../assets/icons/female.svg";

import { ImportExport as ImportIcon } from "@styled-icons/material/ImportExport";

import { Autorenew as ChangeOfEnds } from "@styled-icons/material/Autorenew";
import { Timer as ClockRunning } from "@styled-icons/material/Timer";
import { TimerOff as ClockStopped } from "@styled-icons/material/TimerOff";
import { HourglassTop as TimeOut } from "@styled-icons/material/HourglassTop";
import { OpenInNew as NewAttack } from "@styled-icons/material/OpenInNew";
import { HourglassTop as HourGlass } from "@styled-icons/material/HourglassTop";
// import { ControlCamera as Positioning } from "@styled-icons/material/ControlCamera";
import { SdCardAlert as CardIcon } from "@styled-icons/material/SdCardAlert";
import { Grid4x4 as ControlIcon } from "@styled-icons/material/Grid4x4";
import { Comment as CommunicationIcon } from "@styled-icons/material/Comment";
import { People as TeamWorkIcon } from "@styled-icons/material/People";
import { Lightbulb as DecisionMakingIcon } from "@styled-icons/material/Lightbulb";
import { Assessment as StatsIcon } from "@styled-icons/material/Assessment";
import { VideoLibrary as PlaylistIcon } from "@styled-icons/material/VideoLibrary";
import { CameraEnhance as EnhanceIcon } from "@styled-icons/material/CameraEnhance";
import { FilterVintage as TagIcon } from "@styled-icons/material/FilterVintage";
import { MicNone as MicrophoneIcon } from "@styled-icons/material/MicNone";
import { VideoCall as CreateVideoIcon } from "@styled-icons/material/VideoCall";

import { ViewList as ActionsIcon } from "@styled-icons/material/ViewList";
import { Assessment as ChartsIcon } from "@styled-icons/material/Assessment";
import { Description as SummaryIcon } from "@styled-icons/material/Description";
import { SupervisorAccount as PlayersIcon } from "@styled-icons/material/SupervisorAccount";
import { Dashboard as DivisionsIcon } from "@styled-icons/material/Dashboard";
import { Settings as SettingsIcon } from "@styled-icons/material/Settings";
import { Fullscreen as FullscreenIcon } from "@styled-icons/material/Fullscreen";
import { CloseFullscreen as CloseFullscreenIcon } from "@styled-icons/material/CloseFullscreen";
import { CreateNewFolder as CreateIcon } from "@styled-icons/material/CreateNewFolder";
import { Help as HelpIcon } from "@styled-icons/material/Help";
import { History as HistoryIcon } from "@styled-icons/material/History";
import { CropSquare as PoolsIcon } from "@styled-icons/material/CropSquare";
import { Launch as LaunchIcon } from "@styled-icons/material/Launch";
import { Refresh as RefreshIcon } from "@styled-icons/material/Refresh";
import { GppGood as GoodIcon } from "@styled-icons/material/GppGood";
import { GppBad as BadIcon } from "@styled-icons/material/GppBad";
import { MicNone as MicIcon } from "@styled-icons/material/MicNone";
import { Cancel as CancelIcon } from "@styled-icons/material/Cancel";
import { Sort as SortIcon } from "@styled-icons/material/Sort";
import { ArrowCircleUp as UpIcon } from "@styled-icons/material/ArrowCircleUp";
import { ArrowCircleDown as DownIcon } from "@styled-icons/material/ArrowCircleDown";
import { FilterList as FilterIcon } from "@styled-icons/material/FilterList";
import { Edit as EditIcon } from "@styled-icons/material/Edit";
import { Input as InputIcon } from "@styled-icons/material/Input";
import { PlayCircle as ResumeIcon } from "@styled-icons/material/PlayCircle";

// , { lazy, Suspense }

const Icon = ({ iconType, ...props }) => {
  switch (iconType) {
    case "resumeIcon":
      return <ResumeIcon {...props} />;
    case "inputIcon":
      return <InputIcon {...props} />;
    case "editIcon":
      return <EditIcon {...props} />;
    case "filterIcon":
      return <FilterIcon {...props} />;
    case "upIcon":
      return <UpIcon {...props} />;
    case "downIcon":
      return <DownIcon {...props} />;
    case "sortIcon":
      return <SortIcon {...props} />;
    case "cancelIcon":
      return <CancelIcon {...props} />;
    case "micIcon":
      return <MicIcon {...props} />;
    case "badIcon":
      return <BadIcon {...props} />;
    case "goodIcon":
      return <GoodIcon {...props} />;
    case "refreshIcon":
      return <RefreshIcon {...props} />;
    case "importIcon":
      return <ImportIcon {...props} />;
    case "launchIcon":
      return <LaunchIcon {...props} />;
    case "poolsIcon":
      return <PoolsIcon {...props} />;
    case "historyIcon":
      return <HistoryIcon {...props} />;
    case "helpIcon":
      return <HelpIcon {...props} />;
    case "createIcon":
      return <CreateIcon {...props} />;
    case "microphoneIcon":
      return <MicrophoneIcon {...props} />;
    case "actionsIcon":
      return <ActionsIcon {...props} />;
    case "chartsIcon":
      return <ChartsIcon {...props} />;
    case "summaryIcon":
      return <SummaryIcon {...props} />;
    case "playersIcon":
      return <PlayersIcon {...props} />;
    case "divisionsIcon":
      return <DivisionsIcon {...props} />;
    case "settingsIcon":
      return <SettingsIcon {...props} />;
    case "matchControl":
      return <ControlIcon {...props} />;
    case "communication":
      return <CommunicationIcon {...props} />;
    case "teamWork":
      return <TeamWorkIcon {...props} />;
    case "decisionMaking":
      return <DecisionMakingIcon {...props} />;
    case "hourGlass":
      return <HourGlassIcon {...props} />;
    case "shot":
      return <ShotIcon {...props} fill="yellow" />;
    case "missedShot":
      return <ShotIcon {...props} />;
    case "whistle":
      return <WhistleIcon {...props} />;
    case "steal":
      return <StealIcon {...props} />;
    case "giveCard":
      return <GiveCardIcon {...props} />;
    case "card":
      return <CardIcon {...props} />;
    case "substitution":
      return <SubstitutionIcon {...props} />;
    case "ballOver":
      return <NewAttackIcon {...props} />;
    case "clockRunning":
      return <ClockRunningIcon {...props} />;
    case "clockStopped":
      return <ClockStoppedIcon {...props} />;
    case "ball":
      return <BallIcon {...props} />;
    case "timeOut":
      return <TimeOutIcon {...props} />;
    case "changeOfEnds":
      return <ChangeOfEndsIcon {...props} />;
    case "male":
      return <MaleIcon {...props} />;
    case "female":
      return <FemaleIcon {...props} />;
    case "statsIcon":
      return <StatsIcon {...props} />;
    case "playlistIcon":
      return <PlaylistIcon {...props} />;
    case "enhanceIcon":
      return <EnhanceIcon {...props} />;
    case "tagIcon":
      return <TagIcon {...props} />;
    case "fullscreen":
      return <FullscreenIcon {...props} />;
    case "closeFullscreen":
      return <CloseFullscreenIcon {...props} />;
    case "createVideo":
      return <CreateVideoIcon {...props} />;

    default:
      console.warn("UNRECOGNISED ICON TYPE IN CUSTOM ICON", iconType);
      return null;
  }
};

const CustomIcon = (props) => {
  return (
    <IconWrapper {...props}>
      <Icon {...props} />
    </IconWrapper>
  );
};

export default CustomIcon;

const IconWrapper = styled.div`
  display: flex;
  width: ${(props) => (props.size ? props.size : props.width)}px;
  height: ${(props) => (props.size ? props.size : props.height)}px;
  margin: ${(props) =>
    props.margin || props.margin === 0 ? props.margin : "3px"};
`;

const MaleIcon = styled(Male)`
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  fill: ${(props) => props.color};
`;

const FemaleIcon = styled(Female)`
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  fill: ${(props) => props.color};
`;

const HourGlassIcon = styled(HourGlass)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;

const ShotIcon = styled(Shot)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;
const WhistleIcon = styled(Whistle)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;
const StealIcon = styled(Steal)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;

const GiveCardIcon = styled(GiveCard)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;

const SubstitutionIcon = styled(Substitution)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;

const NewAttackIcon = styled(NewAttack)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  /* stroke: ${(props) => props.fill}; */
  fill: ${(props) => props.fill};
`;

const ClockRunningIcon = styled(ClockRunning)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;

const ClockStoppedIcon = styled(ClockStopped)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;

const BallIcon = styled(Ball)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;

const TimeOutIcon = styled(TimeOut)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;

const ChangeOfEndsIcon = styled(ChangeOfEnds)`
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  fill: ${(props) => props.fill};
`;
