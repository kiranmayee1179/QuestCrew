const VerificationHistory = require("../models/VerificationHistory");

const getVerificationHistory = async (req, res) => {
    try {
        const userId = req.user.userId;

        const Submission = require("../models/Submission");

        const submissions = await Submission.find({ userId });
       

        const submissionIds = submissions.map(
            submission => submission._id
        );

        const history = await VerificationHistory.find({
            submissionId: { $in: submissionIds }
        })
        .populate("submissionId")
        .sort({ reviewedAt: -1 });
        

        return res.status(200).json({
            message: "Verification history retrieved successfully",
            totalRecords: history.length,
            history
        });

    } catch (error) {
        console.error("Get verification history error:", error);

        return res.status(500).json({
            message: "Server error while retrieving verification history"
        });
    }
};

module.exports = { getVerificationHistory };