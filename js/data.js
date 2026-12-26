
/* =========================================
   DEBUG QUEST
   GAME DATA
========================================= */

const DEBUG_QUEST_DATA = {

    // PLAYER INFORMATION
    player: {
        name: "Code Explorer",
        level: 1,
        xp: 0,
        xpToNextLevel: 500,
        completedMissions: 0,
        bugsFixed: 0,
        streak: 0
    },

    // PROGRAMMING KINGDOMS
    kingdoms: [
        {
            id: "java",
            name: "Java Empire",
            icon: "☕",
            description: "Master object-oriented programming, classes, objects and Java logic.",
            difficulty: "Beginner",
            progress: 0,
            missions: 12,
            color: "emerald"
        },
        {
            id: "javascript",
            name: "JavaScript Realm",
            icon: "⚡",
            description: "Explore interactive programming, functions, events and web development.",
            difficulty: "Beginner",
            progress: 0,
            missions: 10,
            color: "lime"
        },
        {
            id: "python",
            name: "Python Wilds",
            icon: "🐍",
            description: "Discover Python fundamentals, loops, functions and problem solving.",
            difficulty: "Beginner",
            progress: 0,
            missions: 10,
            color: "green"
        },
        {
            id: "html",
            name: "HTML Citadel",
            icon: "🏰",
            description: "Build the foundations of the web with HTML elements and structure.",
            difficulty: "Beginner",
            progress: 0,
            missions: 8,
            color: "orange"
        },
        {
            id: "css",
            name: "CSS Sanctuary",
            icon: "🎨",
            description: "Create beautiful interfaces with layouts, animations and styling.",
            difficulty: "Beginner",
            progress: 0,
            missions: 8,
            color: "pink"
        },
        {
            id: "advanced",
            name: "Forbidden Zone",
            icon: "🔥",
            description: "Face advanced challenges and become a legendary bug hunter.",
            difficulty: "Advanced",
            progress: 0,
            missions: 15,
            color: "red"
        }
    ],

    // SKILL TREE
    skills: [
        {
            id: 1,
            name: "Code Initiate",
            icon: "🌱",
            description: "Learn programming fundamentals.",
            requiredLevel: 1,
            unlocked: true
        },
        {
            id: 2,
            name: "Logic Master",
            icon: "🧠",
            description: "Understand conditions, loops and logic.",
            requiredLevel: 2,
            unlocked: false
        },
        {
            id: 3,
            name: "Bug Hunter",
            icon: "🔍",
            description: "Find and fix programming errors.",
            requiredLevel: 4,
            unlocked: false
        },
        {
            id: 4,
            name: "Code Legend",
            icon: "👑",
            description: "Master advanced programming challenges.",
            requiredLevel: 8,
            unlocked: false
        }
    ],

    // MISSIONS
    missions: [
        {
            id: 1,
            title: "The First Bug",
            icon: "🐛",
            description: "Find and fix your first programming error.",
            language: "Java",
            difficulty: "Easy",
            reward: 100,
            completed: false
        },
        {
            id: 2,
            title: "Logic Labyrinth",
            icon: "🧩",
            description: "Solve a challenge using conditions and logical operators.",
            language: "JavaScript",
            difficulty: "Medium",
            reward: 150,
            completed: false
        },
        {
            id: 3,
            title: "The Loop Trap",
            icon: "🔁",
            description: "Escape an infinite loop by correcting the code.",
            language: "Python",
            difficulty: "Medium",
            reward: 200,
            completed: false
        },
        {
            id: 4,
            title: "The Missing Tag",
            icon: "🏷️",
            description: "Repair a broken HTML document.",
            language: "HTML",
            difficulty: "Easy",
            reward: 100,
            completed: false
        },
        {
            id: 5,
            title: "The Style Spell",
            icon: "✨",
            description: "Fix a layout using CSS properties.",
            language: "CSS",
            difficulty: "Easy",
            reward: 120,
            completed: false
        }
    ],

    // ACHIEVEMENTS
    achievements: [
        {
            id: "first-step",
            name: "First Steps",
            icon: "👣",
            description: "Complete your first mission.",
            unlocked: false
        },
        {
            id: "bug-slayer",
            name: "Bug Slayer",
            icon: "⚔️",
            description: "Fix 5 programming bugs.",
            unlocked: false
        },
        {
            id: "xp-master",
            name: "XP Collector",
            icon: "💎",
            description: "Earn 500 XP.",
            unlocked: false
        },
        {
            id: "legend",
            name: "Code Legend",
            icon: "👑",
            description: "Reach level 8.",
            unlocked: false
        }
    ],

    // KNOWLEDGE LIBRARY
    library: [
        {
            id: 1,
            title: "Programming Fundamentals",
            icon: "📚",
            description: "Variables, data types, operators and basic syntax.",
            topics: ["Variables", "Data Types", "Operators", "Input and Output"]
        },
        {
            id: 2,
            title: "Debugging Academy",
            icon: "🔍",
            description: "Understand errors and learn how to fix them.",
            topics: ["Syntax Errors", "Runtime Errors", "Logical Errors", "Testing"]
        },
        {
            id: 3,
            title: "Logic Laboratory",
            icon: "🧠",
            description: "Improve your problem-solving and coding logic.",
            topics: ["Conditions", "Loops", "Functions", "Arrays"]
        }
    ],

    // BOSS ARENA
    boss: {
        name: "Syntax Beast",
        icon: "👾",
        description: "A powerful enemy created from broken code. Find the errors and defeat it!",
        difficulty: "Intermediate",
        reward: 300,
        health: 100
    }

};

// Make game data available to other JavaScript files.
window.DEBUG_QUEST_DATA = DEBUG_QUEST_DATA;
