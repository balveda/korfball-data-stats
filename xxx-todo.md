CONTEXT of ACTIONS

goal:
player
attacking division
defending division
match period
match score

substitution:
in player
out player
substitution team

MATCH STATISTICS

change get data to only get recent actions

COMMENTARY

manual commentary
double click on player =>modal, but click of sub doesn't move them in
processSubListSelectSlot

CHECK
update data is parsing acitons reduntly after parseactions from details?

next time i build players, remove dots from player urls

fix tab problem in Match

sort pools!!
add ranking

look at fix where wkData returns all competitions matches

need to make sure that finished match gets saved (currently in commentary)

find better solution for this

router.get("/processWkMatchData", async function (req, res) {
const processMatchResponse =
await commentaryController.processEndMatchWkDataIfNeeded();
res.json({ processMatchResponse });
});

\*\* restart all dynos
heroku ps:restart

looks at commentaryMatchPlayers

why is WC2007 showing up twice in India wkTeam???

update all matchsStates for players competitionId 156

check a processAfterMatchComplete for those test matches
add proocess processMatchWkData to admin update competition

add open/close all to wkPlayerData and other

check for player.matchesStats

\*\* check matchesStats length EK players et al

convert times to timezone

put in some default team colours

# plusBoot to commentary and tagging projecs - Pueble Nou

dashboard
charts
scorechart
division vs division
percentage scored by boys/girls
Biggest lead of the match

autogenerate match introduction

CommetentaryMatch

player stats

- Competition before this match
-

# highlight commentary training on home page

# Watch Korfball The Easy Way

coach - player - fan

# Live match

- look at match status and find live specific variables and functions

# Commentary

- competitions page
- provide access to on-going tournament
- instructions
- - can I create a function to track players on pitch to the video
-

# wk data exposure

- batch linked players

# Auto-commentary

## coming into the tournament

- x players from the last tournament ['last tournament']
- the teams have met x times with xxx winning y with 2 draws

## before this match

- x players from the last match
- periods summary, NED won the first Q by 3 goals,

## during the match

- this is the biggest lead we have had
- this is the fourth time the game has been level
- the last 3 times DEV was behind
- 73% of teams winning at half-time win

Playlist functionality/behaviour

States
-video fits vertically

- horizontalSpaceAvailable = window.width - playlistVideoWidth
- no horizontal space available
- header position absolute on top of video
- information panels at position absolute on top of video

- video fits horizontally
- verticalSpaceAvailable = window.height - playlistVideoHeight
- header position absolute at bottom of video on top of video
- LOAD MATCH DATA - information panels to flex at bottom of video
- OTHER PLAYLISTS
- players on the same team
- players in the same competition
- other players

# FIXES

- add score to playlist actions
- add year, competition to playlist matches
