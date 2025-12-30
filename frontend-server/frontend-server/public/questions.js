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
        "Music 2024",
        "Sports",
        "World News",
        "Movies & TV",
        "Mixed Bag"
    ],

    // ============================================
    // QUESTIONS - Edit the questions below
    // ============================================
    questions: {
        // -----------------------------------------
        // CATEGORY 1: Music 2024
        // -----------------------------------------
        "Music 2024": {
            100: {
                question: "Which Swedish artist represented Sweden in Eurovision 2024?",
                image: false
            },
            200: {
                question: "Which artist released the album 'The Tortured Poets Department' in 2024?",
                image: false
            },
            300: {
                question: "What song was the most streamed on Spotify in 2024?",
                image: true
            },
            400: {
                question: "Which legendary band announced their reunion tour for 2025?",
                image: false
            },
            500: {
                question: "Which artist broke the record for most Grammy nominations in a single year?",
                image: true
            }
        },

        // -----------------------------------------
        // CATEGORY 2: Sports
        // -----------------------------------------
        "Sports": {
            100: {
                question: "Which city hosted the 2024 Summer Olympics?",
                image: true
            },
            200: {
                question: "Which country won the 2024 European Football Championship?",
                image: false
            },
            300: {
                question: "Who won the Ballon d'Or 2024?",
                image: true
            },
            400: {
                question: "Which tennis player won the most Grand Slam titles in 2024?",
                image: false
            },
            500: {
                question: "What was the biggest sports upset of 2024?",
                image: false
            }
        },

        // -----------------------------------------
        // CATEGORY 3: World News
        // -----------------------------------------
        "World News": {
            100: {
                question: "Which country held a historic presidential election in November 2024?",
                image: false
            },
            200: {
                question: "What major tech company reached a $3 trillion market cap in 2024?",
                image: true
            },
            300: {
                question: "Which European country experienced major protests in 2024?",
                image: false
            },
            400: {
                question: "What groundbreaking AI technology was released in 2024?",
                image: true
            },
            500: {
                question: "Which international agreement was signed by over 100 countries in 2024?",
                image: false
            }
        },

        // -----------------------------------------
        // CATEGORY 4: Movies & TV
        // -----------------------------------------
        "Movies & TV": {
            100: {
                question: "Which movie won Best Picture at the 2024 Oscars?",
                image: true
            },
            200: {
                question: "What was the highest-grossing film of 2024?",
                image: true
            },
            300: {
                question: "Which streaming series had the most viewers in 2024?",
                image: false
            },
            400: {
                question: "Which beloved TV show aired its final episode in 2024?",
                image: false
            },
            500: {
                question: "Which actor made their directorial debut with a critically acclaimed film in 2024?",
                image: true
            }
        },

        // -----------------------------------------
        // CATEGORY 5: Mixed Bag
        // -----------------------------------------
        "Mixed Bag": {
            100: {
                question: "What was the most popular meme of 2024?",
                image: true
            },
            200: {
                question: "Which social media platform saw the biggest growth in 2024?",
                image: false
            },
            300: {
                question: "What food trend took over 2024?",
                image: true
            },
            400: {
                question: "Which video game was the best-selling title of 2024?",
                image: false
            },
            500: {
                question: "What scientific discovery made headlines in 2024?",
                image: false
            }
        }
    }
};

