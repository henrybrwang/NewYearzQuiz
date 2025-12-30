/**
 * New Year's Quiz 2025 - Backend Server
 * WebSocket server for buzzer system
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// CORS configuration
const io = new Server(server, {
    cors: {
        origin: '*', // Allow all origins for now
        methods: ['GET', 'POST']
    }
});

// Game state
const gameState = {
    buzzerEnabled: false,
    buzzerHits: [], // Array of { teamName, timestamp, teamId }
    teams: new Map(), // Map of socketId -> { teamName, teamId }
    tvSocket: null // Socket connection for TV screen
};

// Generate unique team ID
let teamIdCounter = 0;
function generateTeamId() {
    return `team_${++teamIdCounter}_${Date.now()}`;
}

// Helper to get ordered buzzer hits
function getOrderedBuzzerHits() {
    return gameState.buzzerHits
        .slice()
        // Use comparison operators for BigInt (subtraction doesn't work with BigInt)
        .sort((a, b) => {
            if (a.timestamp < b.timestamp) return -1;
            if (a.timestamp > b.timestamp) return 1;
            return 0;
        })
        .map((hit, index) => ({
            ...hit,
            position: index + 1
        }));
}

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Handle team registration
    socket.on('team-register', (data) => {
        const { teamName } = data;
        
        if (!teamName || teamName.trim().length === 0) {
            socket.emit('error', { message: 'Team name is required' });
            return;
        }

        const teamId = generateTeamId();
        gameState.teams.set(socket.id, {
            teamName: teamName.trim(),
            teamId: teamId
        });

        socket.emit('team-registered', {
            teamId: teamId,
            teamName: teamName.trim(),
            buzzerEnabled: gameState.buzzerEnabled
        });

        console.log(`Team registered: ${teamName} (${teamId})`);
    });

    // Handle TV screen connection
    socket.on('tv-connect', () => {
        gameState.tvSocket = socket;
        console.log(`TV screen connected: ${socket.id}`);
        
        // Send current state
        const currentState = {
            enabled: gameState.buzzerEnabled,
            hits: getOrderedBuzzerHits()
        };
        console.log('Sending buzzer-state to TV:', currentState);
        socket.emit('buzzer-state', currentState);
    });

    // Handle question opened (from TV)
    socket.on('question-opened', () => {
        if (socket !== gameState.tvSocket) return;

        gameState.buzzerEnabled = true;
        gameState.buzzerHits = [];

        // Broadcast to all teams that buzzer is enabled
        io.emit('buzzer-enabled');
        console.log('Question opened - buzzer enabled');
    });

    // Handle question closed (from TV)
    socket.on('question-closed', () => {
        if (socket !== gameState.tvSocket) return;

        gameState.buzzerEnabled = false;
        gameState.buzzerHits = [];

        // Broadcast to all teams that buzzer is disabled
        io.emit('buzzer-disabled');
        
        // Send reset to TV
        if (gameState.tvSocket) {
            gameState.tvSocket.emit('buzzer-reset');
        }

        console.log('Question closed - buzzer disabled and reset');
    });

    // Handle buzzer click (from team)
    socket.on('buzzer-click', () => {
        const team = gameState.teams.get(socket.id);
        
        // Debug logging
        console.log(`[BUZZER-CLICK] socketId: ${socket.id}`);
        console.log(`[BUZZER-CLICK] team found: ${!!team}, teamName: ${team?.teamName}`);
        console.log(`[BUZZER-CLICK] buzzerEnabled: ${gameState.buzzerEnabled}`);
        console.log(`[BUZZER-CLICK] current buzzerHits count: ${gameState.buzzerHits.length}`);
        console.log(`[BUZZER-CLICK] registered teams: ${Array.from(gameState.teams.values()).map(t => t.teamName).join(', ')}`);
        
        if (!team) {
            console.log(`[BUZZER-CLICK] ERROR: Team not registered for socket ${socket.id}`);
            socket.emit('error', { message: 'Team not registered' });
            return;
        }

        if (!gameState.buzzerEnabled) {
            console.log(`[BUZZER-CLICK] ERROR: Buzzer not enabled`);
            socket.emit('error', { message: 'Buzzer is not enabled' });
            return;
        }

        // Check if team already buzzed
        const alreadyBuzzed = gameState.buzzerHits.some(
            hit => hit.teamId === team.teamId
        );
        console.log(`[BUZZER-CLICK] alreadyBuzzed: ${alreadyBuzzed}`);

        if (alreadyBuzzed) {
            console.log(`[BUZZER-CLICK] ERROR: Team ${team.teamName} already buzzed`);
            socket.emit('error', { message: 'You have already buzzed' });
            return;
        }

        // Record buzzer hit with high-precision timestamp
        const hit = {
            teamName: team.teamName,
            teamId: team.teamId,
            timestamp: process.hrtime.bigint() // High precision timestamp
        };

        gameState.buzzerHits.push(hit);

        // Send ordered hits to TV screen
        const orderedHits = getOrderedBuzzerHits();
        console.log(`Sending buzzer-hit to TV. TV socket exists: ${!!gameState.tvSocket}, Connected: ${gameState.tvSocket?.connected}`);
        console.log('orderedHits raw:', orderedHits);
        
        // Convert BigInt timestamps to strings for JSON serialization
        const serializableHits = orderedHits.map(hit => ({
            ...hit,
            timestamp: hit.timestamp.toString()
        }));
        
        if (gameState.tvSocket && gameState.tvSocket.connected) {
            const buzzerHitData = {
                teamName: team.teamName,
                position: serializableHits.findIndex(h => h.teamId === team.teamId) + 1,
                allHits: serializableHits
            };
            console.log('Emitting buzzer-hit to TV:', JSON.stringify(buzzerHitData));
            gameState.tvSocket.emit('buzzer-hit', buzzerHitData);
        } else {
            console.warn('TV socket not available or not connected. Cannot send buzzer-hit.');
        }

        // Confirm to team
        socket.emit('buzzer-clicked', {
            position: orderedHits.findIndex(h => h.teamId === team.teamId) + 1
        });

        console.log(`Buzzer hit: ${team.teamName} (position ${orderedHits.findIndex(h => h.teamId === team.teamId) + 1})`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
        
        // Remove team if registered
        if (gameState.teams.has(socket.id)) {
            const team = gameState.teams.get(socket.id);
            console.log(`Team disconnected: ${team.teamName}`);
            gameState.teams.delete(socket.id);
        }

        // Clear TV socket if it was the TV
        if (socket === gameState.tvSocket) {
            gameState.tvSocket = null;
            console.log('TV screen disconnected');
        }
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok',
        buzzerEnabled: gameState.buzzerEnabled,
        activeTeams: gameState.teams.size,
        buzzerHits: gameState.buzzerHits.length
    });
});

// Get server info
app.get('/', (req, res) => {
    res.json({ 
        name: 'New Year\'s Quiz 2025 - Buzzer Server',
        status: 'running',
        version: '1.0.0'
    });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Buzzer server running on port ${PORT}`);
});

