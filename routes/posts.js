const express = require("express");
const protect = require("../middleware/authMiddleware");
const uploadPostImage = require("../middleware/uploadPostImage");

const {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} = require("../controllers/postController");

const router = express.Router();

// Reading published posts is public. Creating, editing and deleting require login.
router.route("/")
  .get(getAllPosts)
  .post(protect, uploadPostImage.single("image"), createPost);

router
  .route("/:id")
  .get(getPostById)
  .patch(protect, uploadPostImage.single("image"), updatePost)
  .put(protect, uploadPostImage.single("image"), updatePost)
  .delete(protect, deletePost);

module.exports = router;
