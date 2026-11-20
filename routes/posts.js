const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} = require("../controllers/postController");

const router = express.Router();

// Reading published posts is public. Creating, editing and deleting require login.
router.route("/").get(getAllPosts).post(protect, createPost);
router
  .route("/:id")
  .get(getPostById)
  .patch(protect, updatePost)
  .put(protect, updatePost)
  .delete(protect, deletePost);

module.exports = router;
