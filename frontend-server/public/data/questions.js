/**
 * New Year's Quiz 2025 - Questions Data
 * ======================================
 * 
 * HOW TO EDIT:
 * 
 * 1. CATEGORIES: Change the names in the "categories" array below.
 *    Make sure you have exactly 5 categories.
 * 
 * 2. QUESTIONS: Each category has questions for 100, 200, 300, 400, and 500 points.
 *    - "question": The text of the question
 *    - "image": Set to true if you want to show an image, false otherwise
 * 
 * 3. IMAGES: Place images in the images folder:
 *    - images/category1/ for the first category
 *    - images/category2/ for the second category
 *    - etc.
 *    Name the images: 100.jpg, 200.jpg, 300.jpg, 400.jpg, 500.jpg
 * 
 * EXAMPLE: If your first category is "Music 2024" and you want an image 
 * for the 100-point question, place it at: images/category1/100.jpg
 */

const quizData = {
    // ============================================
    // CATEGORIES - Edit these names
    // ============================================
    categories: [
        "As seen on screen",
        "Spotify slapped me",
        "IYKYK",
        "News.. worthy?",
        "Viral gems"
    ],

    // ============================================
    // QUESTIONS - Edit the questions below
    // ============================================
    questions: {
        // -----------------------------------------
        // CATEGORY 1: As seen on screen
        // -----------------------------------------
        "As seen on screen": {
            100: {
                question: "What movie was it?",
                image: true
            },
            200: {
                question: "What was it?",
                image: true
            },
            300: {
                question: "What was on the picture?",
                image: true
            },
            400: {
                question: "What is her name?",
                image: true
            },
            500: {
                question: "How old is he?",
                image: true
            }
        },

        // -----------------------------------------
        // CATEGORY 2: Spotify slapped med
        // -----------------------------------------
        "Spotify slapped me": {
            100: {
                question: "Where will Eurovision be hosted next year?",
                image: true
            },
            200: {
                question: "Who performed during the halftime show this year?",
                image: true
            },
            300: {
                question: "What is the name of that band?",
                image: true
            },
            400: {
                question: "What is the album about?",
                image: true
            },
            500: {
                question: "Name one of the movies he's won an Oscar for.",
                image: true
            }
        },

        // -----------------------------------------
        // CATEGORY 3: IYKYK
        // -----------------------------------------
        "IYKYK": {
            100: {
                question: "What zodiac was it for 2025?",
                image: true
            },
            200: {
                question: "What is Pantone's color of the year for 2025?",
                image: true
            },
            300: {
                question: "What is this years word? Doom scroll, rage bait or brain rot?",
                image: true
            },
            400: {
                question: "Where is he from?",
                image: true
            },
            500: {
                question: "Can you name the people behind these 3 iconic Met Gala looks?",
                image: true
            }
        },

        // -----------------------------------------
        // CATEGORY 4: News.. worthy?
        // -----------------------------------------
        "News.. worthy?": {
            100: {
                question: "Whose concert was it?",
                image: true
            },
            200: {
                question: "What did they do to tourists during these protests?",
                image: true
            },
            300: {
                question: "In which country is this museum located?",
                image: true
            },
            400: {
                question: "What is Katy Perry holding in her hand?",
                image: true
            },
            500: {
                question: "What flag/symbol was it?",
                image: true
            }
        },

        // -----------------------------------------
        // CATEGORY 5: Viral gems
        // -----------------------------------------
        "Viral gems": {
            100: {
                question: "What is a fake Labubu called?",
                image: true
            },
            200: {
                question: "What is the filling of this chocolate bar?",
                image: true
            },
            300: {
                question: "What beer am I talking about?",
                image: true
            },
            400: {
                question: "How did they get in?",
                image: true
            },
            500: {
                question: "How many pounds can you actually save for a family of four?",
                image: true
            }
        }
    }
};

