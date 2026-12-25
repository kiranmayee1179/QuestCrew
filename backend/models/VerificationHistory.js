
const mongoose = require("mongoose");

const verificationHistorySchema = new mongoose.Schema({
    submissionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Submission",
        required: true
    },

    reviewedBy: {
        type: Number,
        required: true
    },

    action: {
        type: String,
        enum: ["APPROVED", "REJECTED"],
        required: true
    },

    comment: {
        type: String,
        trim: true
    },

    reviewedAt: {
        type: Date,
        default: Date.now
    }
});

const VerificationHistory = mongoose.model(
    "VerificationHistory",
    verificationHistorySchema
);

module.exports = VerificationHistory;
