
const getLevelDetails = (totalXP = 0) => {
    const xp = Math.max(0, Number(totalXP) || 0);
    const level = Math.floor(xp / 100) + 1;

    let rank;
    let badge;
    let tier;

    if (level <= 2) {
        rank = "Rookie Explorer";
        badge = "Bronze";
        tier = "bronze";
    } else if (level <= 4) {
        rank = "Skill Seeker";
        badge = "Silver";
        tier = "silver";
    } else if (level <= 7) {
        rank = "Rising Achiever";
        badge = "Gold";
        tier = "gold";
    } else if (level <= 10) {
        rank = "Challenge Champion";
        badge = "Platinum";
        tier = "platinum";
    } else if (level <= 15) {
        rank = "Elite Achiever";
        badge = "Diamond";
        tier = "diamond";
    } else if (level <= 20) {
        rank = "Master Challenger";
        badge = "Ruby";
        tier = "ruby";
    } else if (level <= 30) {
        rank = "Legendary Legend";
        badge = "Legendary";
        tier = "legendary";
    } else {
        rank = "Quest Master";
        badge = "Mythic";
        tier = "mythic";
    }

    return {
        level,
        rank,
        badge,
        tier,
        totalXP: xp,
        nextLevelXP: level * 100,
        progressXP: xp % 100,
        progressPercentage: xp % 100
    };
};

module.exports = getLevelDetails;
