
const express = require("express");
const router = express.Router();

const {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead
} = require("../controllers/notificationController");

const authMiddleware = require("../middleware/authMiddleware");

// All notification routes require login
router.use(authMiddleware);

// Get logged-in user's notifications
router.get("/", getNotifications);

// Mark all notifications as read
router.put("/read-all", markAllNotificationsRead);

// Mark one notification as read
router.put("/:id/read", markNotificationRead);

module.exports = router;
