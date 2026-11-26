// const express = require("express");
// const protect = require("../middleware/authMiddleware");
// const {
//   getPostComments,
//   createComment,
//   updateComment,
//   deleteComment,
// } = require("../controllers/commentController");

// const router = express.Router();

// // Mounted at /api so these match the Fieldnotes frontend:
// // GET/POST /api/posts/:postId/comments
// // PATCH/DELETE /api/comments/:commentId
// router.route("/posts/:postId/comments")
//   .get(getPostComments)
//   .post(protect, createComment);

// router.route("/comments/:commentId")
//   .patch(protect, updateComment)
//   .delete(protect, deleteComment);

// module.exports = router;
