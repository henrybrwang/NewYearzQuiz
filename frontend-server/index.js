/**
 * New Year's Quiz 2025 - Frontend Server
 * Serves static files and provides team entry URLs
 */

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

// Backend WebSocket server URL - can be set via environment variable
const BACKEND_URL = process.env.BACKEND_URL || 'https://nye-quiz-buzzer-production.up.railway.app';

// Serve static files from current directory (public folder)
const publicPath = path.join(__dirname, 'public');

// Log for debugging
console.log('Public path:', publicPath);
console.log('__dirname:', __dirname);

// Check if public directory exists
if (!fs.existsSync(publicPath)) {
    console.error(`ERROR: Public directory not found at: ${publicPath}`);
} else {
    console.log('Public directory found');
    const files = fs.readdirSync(publicPath);
    console.log('Files in public:', files);
}

app.use(express.static(publicPath));

// Serve images, data, and other assets
app.use('/images', express.static(path.join(publicPath, 'images')));
app.use('/data', express.static(path.join(publicPath, 'data')));

// Serve config.js with dynamic backend URL
app.get('/config.js', (req, res) => {
    res.setHeader('Content-Type', 'application/javascript');
    res.send(`window.WS_SERVER_URL = '${BACKEND_URL}';`);
});

// Helper function to safely send files
function sendFileSafe(filePath, res) {
    const fullPath = path.join(publicPath, filePath);
    if (fs.existsSync(fullPath)) {
        res.sendFile(fullPath);
    } else {
        console.error(`File not found: ${fullPath}`);
        res.status(404).send(`File not found: ${filePath}`);
    }
}

// Main game board route
app.get('/', (req, res) => {
    sendFileSafe('index.html', res);
});

// Team entry routes - all serve team.html
app.get('/team1', (req, res) => {
    sendFileSafe('team.html', res);
});

app.get('/team2', (req, res) => {
    sendFileSafe('team.html', res);
});

app.get('/team3', (req, res) => {
    sendFileSafe('team.html', res);
});

app.get('/team4', (req, res) => {
    sendFileSafe('team.html', res);
});

app.get('/team5', (req, res) => {
    sendFileSafe('team.html', res);
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok',
        backendUrl: BACKEND_URL
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Frontend server running on port ${PORT}`);
    console.log(`Backend URL: ${BACKEND_URL}`);
    console.log(`Team URLs:`);
    console.log(`  - /team1`);
    console.log(`  - /team2`);
    console.log(`  - /team3`);
    console.log(`  - /team4`);
    console.log(`  - /team5`);
});

