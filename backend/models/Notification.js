
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
    userId: {
        type: Number,
        required: true,
        index: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    message: {
        type: String,
        required: true,
        trim: true
    },

    type: {
        type: String,
        enum: [
            "CHALLENGE",
            "TASK_APPROVED",
            "TASK_REJECTED",
            "TEAM",
            "XP",
            "LEVEL_UP",
            "GENERAL"
        ],
        default: "GENERAL"
    },

    isRead: {
        type: Boolean,
        default: false
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

notificationSchema.index({ userId: 1, createdAt: -1 });

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

module.exports = Notification;
