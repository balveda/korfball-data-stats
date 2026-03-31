# video shorts creatomator

** FLIGHT PREPARATION **

- Mark competition as seniorInternationalCompetition

today

test fix with slider
review alternative
fix logic with competitions, matches in_out

-save videoShort
-preview with different video sizes
-preview with elements positioning
-expose videoShort on api
-preview and position and zoompan video
-allow slow-mo replay of portion

- ffmpeg
- zoompan
- audio clips
- offset audio clips

create video
-tooltip on icon
-create object {config, actions}
action.metaData = {caption: Goal Tom Brady for Ireland, showCurrentScore: true, showCompetitionTitle: false, showMatchTitle: true, showTeam: true}
config has global audio, sizing etc.
actions modify audio, timing,
=> save to mongo

video creator interface

create custom video

- create video short command in match and lists
- link to page that offers options

  - create video short
  - add to video short
  - save and continue
  - save and create video
  - preview?
  - offset audio for better goal reactions

- model VideoShort
  - {videoShortId, title: String, }
-

# Watch Korfball The Easy Way

coach - player - fan

Playlist functionality/behaviour

States

- video fits vertically

- horizontalSpaceAvailable = window.width - playlistVideoWidth
- no horizontal space available
- header position absolute on top of video
- information panels at
- position absolute on top of video

- video fits horizontally
- verticalSpaceAvailable = window.height - playlistVideoHeight

atlas
signed in from bigtombrady && password
korfData - database
-users: uploadfromhome
-from

1. complete react helmet on all pages
2. /matches - load more on scroll
3. add alt to images
4. playlist title
5. do more for referees

decide what do with public commentary matches

\*\* import wk process

- competition
- competitionMatches (should be temp to just get matchIds)

- match
  wkMatch videoURL => null or string
  wkActions
  wkMatchPlayers

admin page

- number of linked players
- update linked players

\*\* data

allow edit action for non-last action

wizzard inputs
:iconType
:iconPosition
:show Team => teamIdentier
:colours

tutorial
:show keys asdf jkl;

Live Capture flow

LiveCaptureFastStart

- config
  -- I want to keep track of match time
  -- I want to keep track of ref's decisions

-- with this team, I want to:
--- I want to track individual players
--- I only want to track goals
--- track all shots with shooters
--- I want to record if they hit the korf

--- I want to record who won free-passes and penalties

--- I want to track which player made a steal
--- I want to track which player earned the retention
--- I want to track who gave the assist for a goal

--- I want to track who let was responsible for letting goals in
--- I want to track who gave penalties and free passes away

- start match

- send config to server=>add server to match
- send teams and create on server
