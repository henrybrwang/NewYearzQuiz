/**
 * New Year's Quiz 2025 - Team Buzzer Client
 * =========================================
 */

// WebSocket server URL - will be set from environment or default to localhost
const WS_SERVER_URL = window.WS_SERVER_URL || 'http://localhost:3000';

// Application state
const appState = {
    socket: null,
    teamName: null,
    teamId: null,
    buzzerEnabled: false,
    hasBuzzed: false
};

// DOM Elements
const registrationScreen = document.getElementById('registrationScreen');
const buzzerScreen = document.getElementById('buzzerScreen');
const registrationForm = document.getElementById('registrationForm');
const teamNameInput = document.getElementById('teamNameInput');
const registerBtn = document.getElementById('registerBtn');
const teamNameDisplay = document.getElementById('teamNameDisplay');
const buzzerButton = document.getElementById('buzzerButton');
const buzzerSubtext = document.getElementById('buzzerSubtext');
const buzzerFeedback = document.getElementById('buzzerFeedback');
const connectionStatus = document.getElementById('connectionStatus');
const statusIndicator = document.getElementById('statusIndicator');
const statusText = document.getElementById('statusText');
// Removed: buzzerStatusIndicator and buzzerStatusText elements no longer exist

/**
 * Initialize WebSocket connection
 */
function initializeWebSocket() {
    try {
        // Socket.io handles protocol conversion automatically, but we can also pass the HTTP URL directly
        appState.socket = io(WS_SERVER_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000
        });

        appState.socket.on('connect', () => {
            updateConnectionStatus(true, 'Connected');
            console.log('Connected to buzzer server');
            
            // If team was already registered, re-register on reconnect
            if (appState.teamName && appState.socket.connected) {
                console.log('Reconnecting - re-registering team:', appState.teamName);
                appState.socket.emit('team-register', { teamName: appState.teamName });
            }
        });

        appState.socket.on('disconnect', () => {
            updateConnectionStatus(false, 'Disconnected');
            console.log('Disconnected from buzzer server');
        });

        appState.socket.on('connect_error', (error) => {
            updateConnectionStatus(false, 'Connection failed');
            console.error('WebSocket connection error:', error);
        });

        // Handle team registration confirmation
        appState.socket.on('team-registered', (data) => {
            appState.teamId = data.teamId;
            appState.teamName = data.teamName;
            appState.buzzerEnabled = data.buzzerEnabled;
            
            // Switch to buzzer screen
            showBuzzerScreen();
            updateBuzzerState();
        });

        // Handle buzzer enabled
        appState.socket.on('buzzer-enabled', () => {
            appState.buzzerEnabled = true;
            appState.hasBuzzed = false;
            updateBuzzerState();
        });

        // Handle buzzer disabled
        appState.socket.on('buzzer-disabled', () => {
            appState.buzzerEnabled = false;
            appState.hasBuzzed = false;
            updateBuzzerState();
        });

        // Handle buzzer click confirmation
        appState.socket.on('buzzer-clicked', (data) => {
            appState.hasBuzzed = true;
            showBuzzerFeedback(`You buzzed in ${data.position}${getOrdinalSuffix(data.position)}!`);
            updateBuzzerState();
        });

        // Handle errors
        appState.socket.on('error', (data) => {
            const errorMsg = data.message || 'An error occurred';
            console.error('Socket error:', errorMsg);
            
            // If "Team not registered" error and we have a team name, try to re-register
            if (errorMsg === 'Team not registered' && appState.teamName && appState.socket.connected) {
                console.log('Team not registered error - attempting to re-register');
                appState.socket.emit('team-register', { teamName: appState.teamName });
                showBuzzerFeedback('Re-registering team...', false);
            } else {
                showBuzzerFeedback(errorMsg, true);
            }
        });

    } catch (error) {
        console.error('Failed to initialize WebSocket:', error);
        updateConnectionStatus(false, 'Failed to connect');
    }
}

/**
 * Update connection status display (only on registration screen)
 */
function updateConnectionStatus(connected, text) {
    // Only update status on registration screen (buzzer screen no longer has status display)
    if (statusIndicator && statusText && !registrationScreen.classList.contains('hidden')) {
        statusIndicator.className = 'status-indicator ' + (connected ? 'connected' : 'disconnected');
        statusText.textContent = text;
    }
}

/**
 * Handle team registration
 */
function handleRegistration(e) {
    e.preventDefault();
    
    const teamName = teamNameInput.value.trim();
    
    if (!teamName) {
        alert('Please enter a team name');
        return;
    }

    if (teamName.length > 30) {
        alert('Team name must be 30 characters or less');
        return;
    }

    registerBtn.disabled = true;
    registerBtn.textContent = 'Joining...';

    // Register team with server
    if (appState.socket && appState.socket.connected) {
        appState.socket.emit('team-register', { teamName: teamName });
    } else {
        alert('Not connected to server. Please wait and try again.');
        registerBtn.disabled = false;
        registerBtn.textContent = 'Join Game';
    }
}

/**
 * Show buzzer screen
 */
function showBuzzerScreen() {
    registrationScreen.classList.add('hidden');
    buzzerScreen.classList.remove('hidden');
    teamNameDisplay.textContent = appState.teamName;
}

/**
 * Update buzzer button state
 */
function updateBuzzerState() {
    // Don't enable buzzer if team is not registered
    if (!appState.teamId || !appState.teamName) {
        buzzerButton.classList.remove('enabled');
        buzzerButton.classList.add('disabled');
        buzzerSubtext.textContent = 'Registering...';
        return;
    }
    
    if (!appState.buzzerEnabled) {
        buzzerButton.classList.remove('enabled');
        buzzerButton.classList.add('disabled');
        buzzerSubtext.textContent = 'Waiting for question...';
        buzzerFeedback.textContent = '';
    } else if (appState.hasBuzzed) {
        buzzerButton.classList.remove('enabled');
        buzzerButton.classList.add('buzzed');
        buzzerSubtext.textContent = 'You have buzzed';
    } else {
        buzzerButton.classList.remove('disabled', 'buzzed');
        buzzerButton.classList.add('enabled');
        buzzerSubtext.textContent = 'Tap to buzz in';
    }
}

/**
 * Handle buzzer button click
 */
function handleBuzzerClick() {
    if (!appState.buzzerEnabled || appState.hasBuzzed) {
        return;
    }

    if (!appState.socket || !appState.socket.connected) {
        showBuzzerFeedback('Not connected to server', true);
        return;
    }

    // Check if team is registered before allowing buzz
    if (!appState.teamId || !appState.teamName) {
        showBuzzerFeedback('Please register first', true);
        // Try to re-register if we have a team name
        if (appState.teamName && appState.socket.connected) {
            appState.socket.emit('team-register', { teamName: appState.teamName });
        }
        return;
    }

    // Send buzzer click to server
    appState.socket.emit('buzzer-click');
    
    // Visual feedback
    buzzerButton.classList.add('clicked');
    setTimeout(() => {
        buzzerButton.classList.remove('clicked');
    }, 200);
}

/**
 * Show buzzer feedback message
 */
function showBuzzerFeedback(message, isError = false) {
    buzzerFeedback.textContent = message;
    buzzerFeedback.className = 'buzzer-feedback ' + (isError ? 'error' : 'success');
    
    setTimeout(() => {
        buzzerFeedback.textContent = '';
        buzzerFeedback.className = 'buzzer-feedback';
    }, 3000);
}

/**
 * Get ordinal suffix (1st, 2nd, 3rd, etc.)
 */
function getOrdinalSuffix(number) {
    const j = number % 10;
    const k = number % 100;
    
    if (j === 1 && k !== 11) return 'st';
    if (j === 2 && k !== 12) return 'nd';
    if (j === 3 && k !== 13) return 'rd';
    return 'th';
}

// Event Listeners
registrationForm.addEventListener('submit', handleRegistration);
buzzerButton.addEventListener('click', handleBuzzerClick);
buzzerButton.addEventListener('touchstart', handleBuzzerClick);

// Prevent form submission on Enter key if input is empty
teamNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !teamNameInput.value.trim()) {
        e.preventDefault();
    }
});

// Initialize WebSocket on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeWebSocket();
    
    // Focus on team name input
    teamNameInput.focus();
});

