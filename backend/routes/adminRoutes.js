const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
    getAllUsers,
    deleteUser
} = require("../controllers/adminController");

router.get(
    "/users",
    authMiddleware,
    roleMiddleware("Admin"),
    getAllUsers
);
router.delete(
    "/users/:userId",
    authMiddleware,
    roleMiddleware("Admin"),
    deleteUser
);
module.exports = router;