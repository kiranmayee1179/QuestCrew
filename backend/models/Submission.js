
const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema({
    userId: {
        type: Number,
        required: true
    },

    challengeId: {
        type: Number,
        required: true
    },

    taskId: {
        type: Number,
        required: true
    },

    description: {
        type: String,
        trim: true
    },

    filePath: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["PENDING", "APPROVED", "REJECTED"],
        default: "PENDING"
    },

    submittedAt: {
        type: Date,
        default: Date.now
    }

});

const Submission = mongoose.model(
    "Submission",
    submissionSchema
);

module.exports = Submission;