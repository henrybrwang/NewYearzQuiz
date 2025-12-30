/**
 * New Year's Quiz 2025 - Game Logic
 * ==================================
 */

// Game state
const gameState = {
    usedQuestions: new Set(),
    currentQuestion: null,
    questionRevealed: false,  // Track if question text is revealed
    socket: null,  // WebSocket connection
    buzzerHits: []  // Array of buzzer hits in order
};

// DOM Elements
const gameBoard = document.getElementById('gameBoard');
const overlay = document.getElementById('overlay');
const questionCard = document.getElementById('questionCard');
const questionText = document.getElementById('questionText');
const questionPoints = document.getElementById('questionPoints');
const questionImage = document.getElementById('questionImage');
const imageContainer = document.getElementById('imageContainer');
const closeBtn = document.getElementById('closeBtn');
const buzzerDisplay = document.getElementById('buzzerDisplay');

// Point values for each row
const pointValues = [100, 200, 300, 400, 500];

// WebSocket server URL - will be set from environment or default to localhost
const WS_SERVER_URL = window.WS_SERVER_URL || 'http://localhost:3000';

/**
 * Initialize WebSocket connection
 */
function initializeWebSocket() {
    try {
        // Socket.io handles protocol conversion automatically, but we can also pass the HTTP URL directly
        gameState.socket = io(WS_SERVER_URL, {
            transports: ['websocket', 'polling']
        });

        gameState.socket.on('connect', () => {
            console.log('Connected to buzzer server');
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/fd7c6edf-bf53-44a9-a692-49d8efb3cff0',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'script.js:connect',message:'Socket connected, registering as TV',data:{socketId:gameState.socket?.id},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A'})}).catch(()=>{});
            // #endregion
            // Register as TV screen
            gameState.socket.emit('tv-connect');
        });

        gameState.socket.on('disconnect', () => {
            console.log('Disconnected from buzzer server');
        });

        gameState.socket.on('connect_error', (error) => {
            console.error('WebSocket connection error:', error);
        });

        // Handle buzzer hit events
        gameState.socket.on('buzzer-hit', (data) => {
            // #region agent log
            fetch('http://127.0.0.1:7243/ingest/fd7c6edf-bf53-44a9-a692-49d8efb3cff0',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'script.js:buzzer-hit',message:'Buzzer hit event received',data:{hasData:!!data,dataType:typeof data,hasAllHits:!!(data&&data.allHits),allHitsLength:data?.allHits?.length,rawData:JSON.stringify(data).substring(0,500)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,C'})}).catch(()=>{});
            // #endregion
            console.log('=== BUZZER HIT EVENT RECEIVED ===');
            console.log('Full data:', JSON.stringify(data, null, 2));
            console.log('data.allHits:', data.allHits);
            if (data.allHits && Array.isArray(data.allHits)) {
                console.log(`Received ${data.allHits.length} hits`);
                updateBuzzerDisplay(data.allHits);
            } else {
                console.warn('buzzer-hit event missing allHits or invalid format:', data);
                // Try to use the data directly if it's an array
                if (Array.isArray(data)) {
                    console.log('Data is array, using directly');
                    updateBuzzerDisplay(data);
                }
            }
        });

        // Handle buzzer reset
        gameState.socket.on('buzzer-reset', () => {
            resetBuzzerDisplay();
        });

        // Handle buzzer state sync
        gameState.socket.on('buzzer-state', (data) => {
            if (data.hits && data.hits.length > 0) {
                updateBuzzerDisplay(data.hits);
            }
        });
    } catch (error) {
        console.error('Failed to initialize WebSocket:', error);
    }
}

/**
 * Update buzzer display with ordered team names
 */
function updateBuzzerDisplay(hits) {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/fd7c6edf-bf53-44a9-a692-49d8efb3cff0',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'script.js:updateBuzzerDisplay',message:'updateBuzzerDisplay called',data:{hitsCount:hits?.length,buzzerDisplayExists:!!buzzerDisplay,buzzerDisplayId:buzzerDisplay?.id},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    console.log('=== updateBuzzerDisplay called ===');
    console.log('Hits received:', hits);
    console.log('buzzerDisplay element:', buzzerDisplay);
    console.log('buzzerDisplay exists:', !!buzzerDisplay);
    
    if (!buzzerDisplay) {
        console.error('ERROR: buzzerDisplay element not found!');
        // Try to find it again
        const found = document.getElementById('buzzerDisplay');
        if (found) {
            console.log('Found buzzerDisplay on retry:', found);
            // Note: We can't reassign const, but this helps debug
        }
        return;
    }
    
    gameState.buzzerHits = hits;
    buzzerDisplay.innerHTML = '';
    
    if (!hits || hits.length === 0) {
        console.log('No hits - removing has-hits class');
        buzzerDisplay.classList.remove('has-hits');
        return;
    }

    console.log(`Adding ${hits.length} buzzer hits to display`);
    buzzerDisplay.classList.add('has-hits');
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/fd7c6edf-bf53-44a9-a692-49d8efb3cff0',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'script.js:updateBuzzerDisplay:afterAddClass',message:'After adding has-hits class',data:{className:buzzerDisplay.className,visibility:window.getComputedStyle(buzzerDisplay).visibility,opacity:window.getComputedStyle(buzzerDisplay).opacity,display:window.getComputedStyle(buzzerDisplay).display},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    console.log('buzzerDisplay classes after adding has-hits:', buzzerDisplay.className);
    console.log('buzzerDisplay computed style visibility:', window.getComputedStyle(buzzerDisplay).visibility);
    console.log('buzzerDisplay computed style opacity:', window.getComputedStyle(buzzerDisplay).opacity);
    
    hits.forEach((hit, index) => {
        const teamElement = document.createElement('div');
        teamElement.className = 'buzzer-team';
        const position = hit.position || (index + 1);
        teamElement.dataset.position = position;
        
        const positionSpan = document.createElement('span');
        positionSpan.className = 'buzzer-position';
        positionSpan.textContent = `${position}.`;
        
        const nameSpan = document.createElement('span');
        nameSpan.className = 'buzzer-team-name';
        nameSpan.textContent = hit.teamName || 'Unknown Team';
        
        teamElement.appendChild(positionSpan);
        teamElement.appendChild(nameSpan);
        buzzerDisplay.appendChild(teamElement);
        
        console.log(`Added team ${hit.teamName} at position ${position}`);
        
        // Add animation delay for staggered appearance
        setTimeout(() => {
            teamElement.classList.add('visible');
        }, index * 100);
    });
    
    // Force a reflow to ensure visibility
    buzzerDisplay.offsetHeight;
    console.log('Final buzzerDisplay innerHTML length:', buzzerDisplay.innerHTML.length);
}

/**
 * Reset buzzer display
 */
function resetBuzzerDisplay() {
    if (!buzzerDisplay) return;
    gameState.buzzerHits = [];
    buzzerDisplay.innerHTML = '';
    buzzerDisplay.classList.remove('has-hits');
}

/**
 * Initialize the game board
 */
function initializeGame() {
    // Clear any existing content
    gameBoard.innerHTML = '';
    
    // Create category headers
    quizData.categories.forEach(category => {
        const header = document.createElement('div');
        header.className = 'category-header';
        header.textContent = category;
        gameBoard.appendChild(header);
    });
    
    // Create question cells for each point value row
    pointValues.forEach(points => {
        quizData.categories.forEach((category, categoryIndex) => {
            const cell = document.createElement('div');
            cell.className = 'question-cell';
            cell.dataset.category = category;
            cell.dataset.points = points;
            cell.dataset.categoryIndex = categoryIndex + 1; // 1-based for folder names
            
            const pointsSpan = document.createElement('span');
            pointsSpan.className = 'points';
            pointsSpan.textContent = points;
            cell.appendChild(pointsSpan);
            
            // Add click event
            cell.addEventListener('click', () => handleCellClick(cell, category, points));
            
            // Add right-click event to reset used questions
            cell.addEventListener('contextmenu', (e) => handleCellRightClick(e, cell, category, points));
            
            gameBoard.appendChild(cell);
        });
    });
    
    // Load saved state from localStorage
    loadGameState();
}

/**
 * Handle cell click
 */
function handleCellClick(cell, category, points) {
    const questionId = `${category}-${points}`;
    
    // Ignore if already used
    if (gameState.usedQuestions.has(questionId)) {
        return;
    }
    
    // Get question data
    const questionData = quizData.questions[category]?.[points];
    
    if (!questionData) {
        console.error(`Question not found for ${category} - ${points}`);
        return;
    }
    
    // Add flip animation to cell
    cell.classList.add('flipping');
    
    // After flip animation, show the overlay
    setTimeout(() => {
        showQuestion(cell, category, points, questionData);
    }, 300);
}

/**
 * Handle cell right-click (to reset used questions)
 */
function handleCellRightClick(e, cell, category, points) {
    e.preventDefault();
    
    const questionId = `${category}-${points}`;
    
    // Only allow reset if question is used
    if (!gameState.usedQuestions.has(questionId)) {
        return;
    }
    
    // Reset the question
    gameState.usedQuestions.delete(questionId);
    cell.classList.remove('used');
    cell.classList.remove('flipping');
    
    // Save state
    saveGameState();
}

/**
 * Show question in overlay
 */
function showQuestion(cell, category, points, questionData) {
    gameState.currentQuestion = {
        cell,
        category,
        points,
        id: `${category}-${points}`
    };
    gameState.questionRevealed = false;  // Reset reveal state
    
    // Hide question text FIRST before setting content
    questionText.classList.add('hidden');
    questionCard.classList.remove('question-revealed');
    
    // Set question text and points
    questionText.textContent = questionData.question;
    questionPoints.textContent = `${points} points`;
    
    // Handle image
    const hasImage = questionData.image === true;
    
    if (hasImage) {
        const categoryIndex = cell.dataset.categoryIndex;
        const imagePath = `images/category${categoryIndex}/${points}.jpg`;
        
        questionImage.src = imagePath;
        questionImage.alt = `Image for ${category} - ${points} points`;
        imageContainer.classList.add('has-image');
        
        // Handle image load error - reveal question if image fails
        questionImage.onerror = () => {
            console.warn(`Image not found: ${imagePath}`);
            imageContainer.classList.remove('has-image');
            // Don't auto-reveal, let user click
        };
    } else {
        imageContainer.classList.remove('has-image');
        questionImage.src = '';
    }
    
    // Show overlay after setting up hidden state
    requestAnimationFrame(() => {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
    
    // Notify server that question is opened
    if (gameState.socket && gameState.socket.connected) {
        gameState.socket.emit('question-opened');
        resetBuzzerDisplay();
    }
}

/**
 * Reveal the question text (called on second click)
 */
function revealQuestion() {
    if (gameState.questionRevealed) return;
    
    gameState.questionRevealed = true;
    questionText.classList.remove('hidden');
    questionCard.classList.add('question-revealed');
}

/**
 * Close question overlay
 */
function closeQuestion() {
    if (!gameState.currentQuestion) return;
    
    const { cell, id } = gameState.currentQuestion;
    
    // Mark question as used
    gameState.usedQuestions.add(id);
    cell.classList.add('used');
    cell.classList.remove('flipping');
    
    // Hide overlay
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    
    // Notify server that question is closed
    if (gameState.socket && gameState.socket.connected) {
        gameState.socket.emit('question-closed');
    }
    
    // Save state
    saveGameState();
    
    // Clear current question
    gameState.currentQuestion = null;
}

/**
 * Save game state to localStorage
 */
function saveGameState() {
    const state = {
        usedQuestions: Array.from(gameState.usedQuestions)
    };
    localStorage.setItem('nyeQuiz2025State', JSON.stringify(state));
}

/**
 * Load game state from localStorage
 */
function loadGameState() {
    try {
        const saved = localStorage.getItem('nyeQuiz2025State');
        if (saved) {
            const state = JSON.parse(saved);
            gameState.usedQuestions = new Set(state.usedQuestions || []);
            
            // Mark used cells
            gameState.usedQuestions.forEach(questionId => {
                const [category, points] = parseQuestionId(questionId);
                const cell = document.querySelector(
                    `.question-cell[data-category="${category}"][data-points="${points}"]`
                );
                if (cell) {
                    cell.classList.add('used');
                }
            });
        }
    } catch (e) {
        console.warn('Could not load saved game state:', e);
    }
}

/**
 * Parse question ID back to category and points
 */
function parseQuestionId(questionId) {
    const lastDash = questionId.lastIndexOf('-');
    const category = questionId.substring(0, lastDash);
    const points = parseInt(questionId.substring(lastDash + 1), 10);
    return [category, points];
}

/**
 * Reset the game (clear all used questions)
 */
function resetGame() {
    if (confirm('Are you sure you want to reset the game? All progress will be lost.')) {
        gameState.usedQuestions.clear();
        localStorage.removeItem('nyeQuiz2025State');
        
        // Remove used class from all cells
        document.querySelectorAll('.question-cell.used').forEach(cell => {
            cell.classList.remove('used');
        });
    }
}

// Event Listeners
closeBtn.addEventListener('click', closeQuestion);

// Click on question card to reveal question text (or close if already revealed)
questionCard.addEventListener('click', (e) => {
    // Don't trigger if clicking the close button
    if (e.target === closeBtn) return;
    
    if (!gameState.questionRevealed) {
        // First click: reveal the question
        revealQuestion();
    }
});

// Close on overlay click (outside card)
overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
        closeQuestion();
    }
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
        closeQuestion();
    }
});

// Expose reset function globally for debugging/admin
window.resetQuiz = resetGame;

// Expose test function for buzzer display
window.testBuzzerDisplay = function() {
    console.log('Testing buzzer display...');
    const testHits = [
        { teamName: 'Test Team 1', position: 1, teamId: 'test1' },
        { teamName: 'Test Team 2', position: 2, teamId: 'test2' }
    ];
    updateBuzzerDisplay(testHits);
    console.log('Test hits displayed. Check if buzzer display is visible.');
};

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Verify buzzer display element exists
    if (!buzzerDisplay) {
        console.error('ERROR: buzzerDisplay element not found in DOM!');
    } else {
        console.log('buzzerDisplay element found:', buzzerDisplay);
    }
    
    initializeGame();
    // Initialize WebSocket after DOM is ready
    initializeWebSocket();
});

