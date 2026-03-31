import React from "react";
import styled from "styled-components";
import { nanoid } from "nanoid";
import { Clear } from "@styled-icons/material/Clear";

import { sanitize } from "../../utils/formatText";

const CreateMatchPasteData = ({ setTeams, setPlayers, setMatch }) => {
  const match = {};
  const positions = ["A", "D", "R"];
  const [importStatus, setImportStatus] = React.useState({
    status: "idle",
    errors: [],
    readyToImport: false,
  });

  const minChars = (string, minLength) => {
    return string && string.length >= minLength ? string : null;
  };

  const validateData = ({ teams }) => {
    const valid = teams.length === 2;
    return { valid, error: ` need 2 teams` };
  };

  const handleClearData = () => {
    setImportStatus({
      status: "idle",
      errors: [],
      readyToImport: false,
    });
  };

  const onTextAreaChange = async (e) => {
    let lines;
    let newPastedText = "";
    const isPastedFromExcel = e.target.value.search("\t") > 0;
    if (isPastedFromExcel) {
      lines = e.target.value.split("\n");
    } else {
      let index = 0;
      lines = [];
      e.target.value.split("").forEach((c) => {
        if (c === "\n") {
          if (index === 4) {
            newPastedText = newPastedText + "--new-line--";
            index = 0;
          } else {
            newPastedText = newPastedText + "\t";
            index++;
          }
        } else {
          newPastedText = newPastedText + c;
        }
      });
      lines = newPastedText.split("--new-line--");
    }

    const importedObjects = [];
    const players = [];
    lines.forEach((line, index) => {
      if (line.length > 1) {
        const cells = line.split("\t").map((c) => sanitize(c.trim()));
        const teamName = minChars(cells[0], 2);
        const shirtNumber =
          cells[1] && minChars(cells[1], 1)
            ? minChars(cells[1], 1).substring(0, 2)
            : null;
        const playerName = minChars(cells[2], 1);
        const playerGender = cells[3];
        const position = positions.includes(cells[4]) ? cells[4] : "R";
        const wkTeamId = cells[5];
        const competitionId = cells[6];
        if (
          !(
            teamName === "Team" &&
            playerName === "Name" &&
            shirtNumber === "Nu"
          )
        ) {
          importedObjects.push({
            teamName,
            playerName,
            playerGender,
            position,
            shirtNumber,
            lineIndex: index,
            wkTeamId,
            competitionId,
          });
        }
      }
    });
    const teamNames = importedObjects.reduce((acc, val) => {
      if (val && !acc.includes(val.teamName) && acc.length < 3) {
        acc.push(val.teamName);
      }
      return acc;
    });

    match.matchId = nanoid();

    const teams = [];
    teamNames.forEach((teamName, index) => {
      teams.push({
        teamName: teamName,
        matchId: match.matchId,
        wkTeamId: importedObjects.reduce((acc, val) => {
          return !acc && val === teamName ? val.wkTeamId : acc;
        }),
        competitionId: importedObjects.reduce((acc, val) => {
          return !acc && val.competitionId ? val.competitionId : acc;
        }),
        teamId: nanoid(),
        colour: index === 0 ? "#2196f3" : "blue",
        textColour: "white",
        manualInputTeam: true,
        score: 0,
      });
    });
    const checkValid = validateData({ teams });
    if (checkValid.valid) {
      teams.forEach((team, index) => {
        importedObjects
          .filter((p) => p.teamName === team.teamName)
          .forEach((p) => {
            const divisionExtension =
              p.position === "A" ? "A" : p.position === "D" ? "D" : "Sub";
            const teamHomeVsAway = index === 0 ? "home" : "away";
            players.push({
              startingPosition: `${teamHomeVsAway}${divisionExtension}`,
              divisionLabel: `${teamHomeVsAway}${divisionExtension}`,
              playerId: nanoid(),
              matchId: match.matchId,
              playerName: p.playerName,
              teamId: team.teamId,
              teamName: team.teamName,
              playerGender: p.playerGender,
              position: p.position,
              shirtNumber: p.shirtNumber,
              shirtInteger: parseInt(p.shirtNumber, 10),
            });
          });
      });

      const matchObject = {
        ...match,
        homeTeamId: teams[0].teamId,
        awayTeamId: teams[1].teamId,
        homeTeam: teams[0].teamName,
        awayTeam: teams[1].teamName,
      };

      setImportStatus({ status: "ready", errors: [], readyToImport: true });
      setMatch(matchObject);

      setTeams(teams);
      setPlayers(players);
    } else {
      const uniqueErrors = errors.reduce(
        (acc, val) => {
          if (!acc.includes(val)) {
            acc.push(val);
          }
          return acc;
        },
        [checkValid.error]
      );
      setImportStatus({ ...importStatus, errors: uniqueErrors });
    }
  };

  const { readyToImport, errors } = importStatus;

  return (
    <Container>
      <PlayersForm onSubmit={(e) => e.preventDefault()}>
        {!readyToImport && (
          <ImportDescription>
            <SectionHeader>
              Paste all match players from excel using the following format:
            </SectionHeader>
            <CellLine>
              <HeaderCell>Team</HeaderCell>
              <HeaderCell>Number</HeaderCell>
              <HeaderCell>Name</HeaderCell>
              <HeaderCell>male/female</HeaderCell>
              <HeaderCell>Position - A/D/R</HeaderCell>
              <HeaderCell>teamId</HeaderCell>
              <HeaderCell>competitionIdId</HeaderCell>
            </CellLine>
            <CellLine>
              <TextCell>Vultrix</TextCell>
              <TextCell>9</TextCell>
              <TextCell>Dave Jones</TextCell>
              <TextCell>male</TextCell>
              <TextCell>A</TextCell>
              <TextCell>24</TextCell>
              <TextCell>2001</TextCell>
            </CellLine>
            <CellLine>
              <TextCell>Birmingham City</TextCell>
              <TextCell>6</TextCell>
              <TextCell>Susan Smith</TextCell>
              <TextCell>female</TextCell>
              <TextCell>D</TextCell>
              <TextCell>25</TextCell>
              <TextCell>2001</TextCell>
            </CellLine>
            <CellLine>
              <TextCell>...</TextCell>
              <TextCell>...</TextCell>
              <TextCell>...</TextCell>
              <TextCell>...</TextCell>
              <TextCell>...</TextCell>
            </CellLine>
          </ImportDescription>
        )}

        {!readyToImport && !errors.length && (
          <PasteTextArea
            placeholder={`paste here`}
            onChange={(e) => onTextAreaChange(e)}
          />
        )}
        {!!errors.length && (
          <ErrorsWrapper>
            <SectionHeader>import error</SectionHeader>
            {errors.map((errorText, index) => {
              return (
                <ErrorMessage key={`error${index}`}>{errorText}</ErrorMessage>
              );
            })}
          </ErrorsWrapper>
        )}
        {!!errors.length && (
          <ButtonRow>
            <MetaButton onClick={handleClearData}>
              <ButtonText>Clear</ButtonText>
              <ClearIcon />
            </MetaButton>
          </ButtonRow>
        )}
      </PlayersForm>
    </Container>
  );
};

export default CreateMatchPasteData;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  color: ${(props) => props.theme.colours.mainColour};
  background: ${(props) => props.theme.colours.mainBackground};
  padding: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  width: 100%;
`;

const ErrorsWrapper = styled.div`
  display: flex;
  justify-content: right;
  flex-direction: column;
  color: red;
  padding: 5px 5px 5px 10px;
  font-style: italic;
  width: 100%;
`;

const ErrorMessage = styled.div`
  display: flex;
  color: red;
`;

const PlayersForm = styled.form`
  display: "flex";
  flex-direction: column;
  padding: 5px;
  width: 100%;
`;

const ClearIcon = styled(Clear)`
  height: 20px;
  width: 20px;
  margin: auto 5px auto 5px;
`;

const PasteTextArea = styled.textarea`
  margin-top: 5px;
  width: 100%;
  height: 120px;
  background-color: transparent;
  border-radius: 2px;
  color: ${(props) => props.theme.colours.black};
  outline: none;
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: row;
`;

const ImportDescription = styled.div`
  display: flex;
  flex-direction: column;
`;

const CellLine = styled.div`
  display: flex;
  flex-direction: row;
`;

const HeaderCell = styled.div`
  display: flex;
  padding: 3px;
  border: 1px solid ${(props) => props.theme.commentary.colours.modalDivider};
  padding: 3px;
  flex: 1;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const TextCell = styled.div`
  display: flex;
  padding: 3px;
  background-color: ${(props) => props.theme.colours.excelTableBackground};
  color: ${(props) => props.theme.colours.excelTableTextColour};
  border: 1px solid ${(props) => props.theme.colours.blackOpacity40};
  padding: 3px;
  flex: 1;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  border-radius: 4px;
  color: white;
  background: gray;
  align-items: center;
  cursor: pointer;
  margin-left: auto;
  margin-top: 5px;
  margin-bottom: 5px;
  padding: 4px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 10px;
  margin-top: 2px;
`;

const SectionHeader = styled.div`
  display: flex;
  flex-direction: row;
  margin-bottom: 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  padding-bottom: 5px;
  opacity: 0.8;
`;
