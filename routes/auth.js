const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register); //signUp
router.post("/login", login); //signIn
router.get("/me", protect, getMe);//user profile

module.exports = router;
