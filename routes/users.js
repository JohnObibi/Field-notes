const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getUserById,
} = require("../controllers/userControllers");

const router = express.Router();

router.route("/").get(protect, getAllUsers).post(createUser);
router.route("/:id").get(getUserById).patch(updateUser).delete(deleteUser);

module.exports = router;
