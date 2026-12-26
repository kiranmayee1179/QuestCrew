
const mongoose = require("mongoose");

const streakSchema = new mongoose.Schema({
    userId: {
        type: Number,
        required: true,
        unique: true,
        index: true
    },

    currentStreak: {
        type: Number,
        default: 0
    },

    longestStreak: {
        type: Number,
        default: 0
    },

    lastSubmissionDate: {
        type: String,
        default: null
    },

    activeDates: {
        type: [String],
        default: []
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Streak", streakSchema);
