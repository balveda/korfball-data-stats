import { formatPlayerNameToTitleCase } from "../../../utils/formatText";
import { SET_PLAYERS, SAVE_NEW_PLAYER } from "./playersReducerTypes";

export default function playersReducer(state, action) {
  switch (action.type) {
    case SET_PLAYERS:
      return [
        ...action.payload.value.map((p) => {
          p.divisionLabel = p.startingPosition;
          p.playerName = formatPlayerNameToTitleCase(p.playerName);
          return p;
        }),
      ];
    case SAVE_NEW_PLAYER:
      return [...state, action.payload.value];
    default:
      console.warn("UNKNOWN PLAYERS REDUCER ACTION TYPE", action.type);
      return state;
  }
}
