const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema({
    userId: {
        type: Number,
        required: true
    },
    activity: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

module.exports = ActivityLog;