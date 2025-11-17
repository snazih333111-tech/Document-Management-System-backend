const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../Middleware/authMiddleware");

router.post("/login", authController.login);
router.post("/register", authController.register);

router.get("/profile", authMiddleware, authController.getProfile);
router.put("/profile", authMiddleware, authController.updateProfile);

module.exports = router;
