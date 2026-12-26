
/* =========================================
   DEBUG QUEST
   GAME MECHANICS
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const gameData = window.DEBUG_QUEST_DATA;

    if (!gameData) {
        console.error("Game data not found!");
        return;
    }

    const player = gameData.player;

    // UPDATE XP DISPLAY
    function updateXPDisplay() {

        const xpCounter = document.querySelector(".xp-counter");

        if (xpCounter) {
            xpCounter.textContent = `💎 ${player.xp} XP`;
        }

        const levelElements = document.querySelectorAll(".player-level");

        levelElements.forEach(element => {
            element.textContent = player.level;
        });

    }

    // LEVEL UP SYSTEM
    function checkLevelUp() {

        while (player.xp >= player.xpToNextLevel) {

            player.xp -= player.xpToNextLevel;
            player.level++;

            player.xpToNextLevel += 250;

            alert(`🎉 LEVEL UP! You are now Level ${player.level}!`);

        }

        updateSkills();
        updateXPDisplay();

    }

    // ADD XP
    function earnXP(amount) {

        player.xp += amount;

        checkLevelUp();

        updateAchievements();

        console.log(`${amount} XP earned!`);

    }

    // COMPLETE MISSION
    function completeMission(missionId) {

        const mission = gameData.missions.find(
            item => item.id === missionId
        );

        if (!mission) {
            console.error("Mission not found!");
            return;
        }

        if (mission.completed) {
            alert("You have already completed this mission!");
            return;
        }

        mission.completed = true;

        player.completedMissions++;
        player.bugsFixed++;

        earnXP(mission.reward);

        updateMissionButtons();
        updateAchievements();

        alert(`🏆 Mission Completed!\nYou earned ${mission.reward} XP!`);

    }

    // UPDATE MISSION BUTTONS
    function updateMissionButtons() {

        const buttons = document.querySelectorAll(".mission-complete");

        buttons.forEach(button => {

            const missionId = Number(button.dataset.missionId);

            const mission = gameData.missions.find(
                item => item.id === missionId
            );

            if (mission && mission.completed) {
                button.textContent = "✓ Completed";
                button.disabled = true;
            }

        });

    }

    // UNLOCK SKILLS
    function updateSkills() {

        gameData.skills.forEach(skill => {

            if (player.level >= skill.requiredLevel) {
                skill.unlocked = true;
            }

        });

        console.log("Skills updated!");

    }

    // UPDATE ACHIEVEMENTS
    function updateAchievements() {

        gameData.achievements.forEach(achievement => {

            if (
                achievement.id === "first-step" &&
                player.completedMissions >= 1
            ) {
                achievement.unlocked = true;
            }

            if (
                achievement.id === "bug-slayer" &&
                player.bugsFixed >= 5
            ) {
                achievement.unlocked = true;
            }

            if (
                achievement.id === "xp-master" &&
                player.xp >= 500
            ) {
                achievement.unlocked = true;
            }

            if (
                achievement.id === "legend" &&
                player.level >= 8
            ) {
                achievement.unlocked = true;
            }

        });

        console.log("Achievements updated!");

    }

    // MAKE FUNCTIONS AVAILABLE TO OTHER FILES
    window.DebugQuestGame = {
        earnXP,
        completeMission,
        updateXPDisplay,
        updateSkills,
        updateAchievements
    };

    // INITIALIZE GAME
    updateXPDisplay();
    updateSkills();
    updateAchievements();

});
