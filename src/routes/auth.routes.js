const express = require("express");
const router = express.Router();
const controller = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.post("/register", controller.register);
router.post("/login", controller.login);
router.get("/users", authMiddleware, controller.getAllUsers);
router.post("/refresh", controller.refreshToken);
router.post("/logout", authMiddleware, controller.logout);

module.exports = router;
