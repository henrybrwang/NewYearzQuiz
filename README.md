# New Year's Quiz 2025 - Multiplayer Buzzer System

A Jeopardy-style quiz game with real-time multiplayer buzzer functionality for teams to compete.

## Features

- **Interactive Game Board**: 5 categories × 5 point values (100-500 points)
- **Real-time Buzzer System**: Teams can buzz in from their phones
- **Ordered Display**: Shows team names in order of buzz speed on the TV screen
- **State Persistence**: Remembers which questions have been used
- **Beautiful UI**: Animated backgrounds with champagne bubbles and twinkling stars

## Architecture

- **Frontend**: HTML/CSS/JavaScript (main game board + team registration page)
- **Frontend Server**: Node.js/Express (serves static files and provides team URLs)
- **Backend**: Node.js/Express with Socket.io (WebSocket server)
- **Hosting**: Railway (both frontend and backend servers)

## Setup

### 1. Backend Server (Railway)

The backend server is deployed on Railway at:
`https://nye-quiz-buzzer-production.up.railway.app`

To redeploy or update:
```bash
cd server
railway deploy
```

### 2. Frontend Server (Railway)

The frontend server is deployed on Railway at:
`https://nye-quiz-frontend-production.up.railway.app`

**Team Entry URLs:**
- Team 1: `https://nye-quiz-frontend-production.up.railway.app/team1`
- Team 2: `https://nye-quiz-frontend-production.up.railway.app/team2`
- Team 3: `https://nye-quiz-frontend-production.up.railway.app/team3`
- Team 4: `https://nye-quiz-frontend-production.up.railway.app/team4`
- Team 5: `https://nye-quiz-frontend-production.up.railway.app/team5`

**Main Game Board:**
- `https://nye-quiz-frontend-production.up.railway.app/`

To redeploy or update:
```bash
cd frontend-server
railway deploy
```

### 3. Configuration

The frontend server automatically serves `config.js` with the correct backend URL. The backend URL is set via the `BACKEND_URL` environment variable in Railway.

### 4. Local Development

To run the backend locally:
```bash
cd server
npm install
npm start
```

To run the frontend server locally:
```bash
cd frontend-server
npm install
BACKEND_URL=http://localhost:3000 npm start
```

Then access:
- Main game: `http://localhost:3001/`
- Team 1: `http://localhost:3001/team1`
- Team 2: `http://localhost:3001/team2`
- etc.

## Usage

### For the Game Host (TV Screen)

1. Open `https://nye-quiz-frontend-production.up.railway.app/` on the TV/display screen
2. The game board will automatically connect to the buzzer server
3. Click on question cells to open them
4. When a question opens, teams can buzz in
5. Team names will appear on the right side in order of buzz speed
6. Close the question to reset the buzzer for the next question

### For Teams (Mobile Phones)

1. Open one of the team URLs on a mobile device:
   - Team 1: `/team1`
   - Team 2: `/team2`
   - Team 3: `/team3`
   - Team 4: `/team4`
   - Team 5: `/team5`
2. Enter your team name
3. Click "Join Game"
4. Wait for a question to be opened
5. When the buzzer button turns gold and pulses, tap it to buzz in
6. Your position will be displayed

## File Structure

```
.
├── index.html          # Main game board (TV screen)
├── script.js           # Game logic + WebSocket client
├── style.css           # Main game styles
├── team.html           # Team registration & buzzer page
├── team.js             # Team WebSocket client
├── team.css            # Team page styles
├── config.js           # WebSocket server URL configuration (served dynamically)
├── data/
│   └── questions.js   # Quiz questions and categories
├── images/             # Question images (category1-5 folders)
├── server/             # Backend server
│   ├── index.js        # Express + Socket.io server
│   ├── package.json    # Node.js dependencies
│   └── Procfile        # Railway deployment config
└── frontend-server/    # Frontend server
    ├── index.js        # Express server serving static files
    ├── package.json    # Node.js dependencies
    └── Procfile        # Railway deployment config
```

## Customization

### Adding Questions

Edit `data/questions.js`:
- Update category names in the `categories` array
- Add questions for each point value (100, 200, 300, 400, 500)
- Set `image: true` if the question has an image
- Place images in `images/category1/` through `images/category5/` folders
- Name images as `100.jpg`, `200.jpg`, etc.

### Styling

- Main game: `style.css`
- Team page: `team.css`
- Color scheme defined in CSS variables at the top of each file

## WebSocket Events

### TV Screen → Server
- `tv-connect` - Register as TV screen
- `question-opened` - Question overlay opened
- `question-closed` - Question overlay closed

### Team → Server
- `team-register` - Register team with name
- `buzzer-click` - Team buzzer clicked

### Server → TV Screen
- `buzzer-hit` - Team buzzed in (with ordered list)
- `buzzer-reset` - Reset buzzer display

### Server → Teams
- `team-registered` - Registration confirmed
- `buzzer-enabled` - Buzzer is now active
- `buzzer-disabled` - Buzzer is now inactive
- `buzzer-clicked` - Buzzer click confirmed with position

## Troubleshooting

### Teams can't connect
- Verify the backend server is running (check Railway dashboard)
- Check that `BACKEND_URL` environment variable is set in frontend Railway service
- Check browser console for WebSocket errors
- Ensure teams are using the correct team URLs (`/team1`, `/team2`, etc.)

### Buzzer not working
- Ensure TV screen is connected (check browser console)
- Verify question overlay is open
- Check that teams have registered successfully
- Verify both frontend and backend servers are running

### Deployment issues
- Make sure both `server/package.json` and `frontend-server/package.json` have all dependencies
- Verify Railway projects are linked correctly
- Check Railway logs for errors
- Ensure `BACKEND_URL` environment variable is set in frontend service

## License

MIT

