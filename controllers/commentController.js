// const mongoose = require("mongoose");
// const Comment = require("../models/commentmodel");
// const Post = require("../models/postmodel");

// const COMMENT_AUTHOR_FIELDS = "name";

// const validId = (id) => mongoose.isValidObjectId(id);
// const isAdmin = (user) => user?.role === "admin";
// const isOwner = (comment, user) =>
//   comment.user?.toString() === user?._id?.toString();

// const sendError = (res, error) => {
//   if (error.name === "ValidationError" || error.name === "CastError") {
//     return res.status(400).json({ success: false, message: error.message });
//   }
//   console.error("Comment controller error:", error);
//   return res.status(500).json({
//     success: false,
//     message: "An unexpected error occurred while processing the comment request",
//   });
// };

// // GET /api/posts/:postId/comments
// // Comments on published posts are publicly readable.
// const getPostComments = async (req, res) => {
//   try {
//     const { postId } = req.params;
//     if (!validId(postId)) {
//       return res.status(400).json({ success: false, message: "Invalid post ID" });
//     }

//     const post = await Post.findById(postId).select("published");
//     if (!post || !post.published) {
//       return res.status(404).json({ success: false, message: "Post not found" });
//     }

//     const comments = await Comment.find({ post: postId })
//       .populate("user", COMMENT_AUTHOR_FIELDS)
//       .sort({ createdAt: 1 });

//     return res.status(200).json({
//       success: true,
//       count: comments.length,
//       data: comments,
//     });
//   } catch (error) {
//     return sendError(res, error);
//   }
// };

// // POST /api/posts/:postId/comments — login required.
// const createComment = async (req, res) => {
//   try {
//     const { postId } = req.params;
//     const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
//     const parentCommentId = req.body?.parentComment || null;

//     if (!validId(postId)) {
//       return res.status(400).json({ success: false, message: "Invalid post ID" });
//     }
//     if (!content) {
//       return res.status(400).json({ success: false, message: "Comment content is required" });
//     }
//     if (content.length > 2000) {
//       return res.status(400).json({ success: false, message: "Comment cannot exceed 2,000 characters" });
//     }

//     const post = await Post.findById(postId).select("published");
//     if (!post || !post.published) {
//       return res.status(404).json({ success: false, message: "Post not found" });
//     }

//     let parentComment = null;
//     if (parentCommentId !== null) {
//       if (!validId(parentCommentId)) {
//         return res.status(400).json({ success: false, message: "Invalid parent comment ID" });
//       }
//       parentComment = await Comment.findOne({ _id: parentCommentId, post: postId });
//       if (!parentComment) {
//         return res.status(404).json({ success: false, message: "Parent comment not found on this post" });
//       }
//     }

//     const comment = await Comment.create({
//       post: postId,
//       user: req.user._id,
//       content,
//       parentComment: parentComment?._id || null,
//     });
//     await comment.populate("user", COMMENT_AUTHOR_FIELDS);

//     return res.status(201).json({
//       success: true,
//       message: parentComment ? "Reply added successfully" : "Comment added successfully",
//       data: comment,
//     });
//   } catch (error) {
//     return sendError(res, error);
//   }
// };

// // PATCH /api/comments/:commentId — comment owner (or admin) only.
// const updateComment = async (req, res) => {
//   try {
//     const { commentId } = req.params;
//     if (!validId(commentId)) {
//       return res.status(400).json({ success: false, message: "Invalid comment ID" });
//     }

//     const comment = await Comment.findById(commentId);
//     if (!comment) {
//       return res.status(404).json({ success: false, message: "Comment not found" });
//     }
//     if (!isOwner(comment, req.user) && !isAdmin(req.user)) {
//       return res.status(403).json({ success: false, message: "You are not allowed to edit this comment" });
//     }

//     const content = typeof req.body?.content === "string" ? req.body.content.trim() : "";
//     if (!content) {
//       return res.status(400).json({ success: false, message: "Comment content is required" });
//     }
//     if (content.length > 2000) {
//       return res.status(400).json({ success: false, message: "Comment cannot exceed 2,000 characters" });
//     }

//     comment.content = content;
//     await comment.save();
//     await comment.populate("user", COMMENT_AUTHOR_FIELDS);

//     return res.status(200).json({
//       success: true,
//       message: "Comment updated successfully",
//       data: comment,
//     });
//   } catch (error) {
//     return sendError(res, error);
//   }
// };

// // Delete a comment and all replies below it so no orphaned reply threads remain.
// const deleteCommentTree = async (commentId) => {
//   const descendants = await Comment.find({ parentComment: commentId }).select("_id");
//   for (const descendant of descendants) {
//     await deleteCommentTree(descendant._id);
//   }
//   await Comment.deleteOne({ _id: commentId });
// };

// // DELETE /api/comments/:commentId — comment owner (or admin) only.
// const deleteComment = async (req, res) => {
//   try {
//     const { commentId } = req.params;
//     if (!validId(commentId)) {
//       return res.status(400).json({ success: false, message: "Invalid comment ID" });
//     }

//     const comment = await Comment.findById(commentId);
//     if (!comment) {
//       return res.status(404).json({ success: false, message: "Comment not found" });
//     }
//     if (!isOwner(comment, req.user) && !isAdmin(req.user)) {
//       return res.status(403).json({ success: false, message: "You are not allowed to delete this comment" });
//     }

//     await deleteCommentTree(comment._id);
//     return res.status(200).json({ success: true, message: "Comment and its replies deleted successfully" });
//   } catch (error) {
//     return sendError(res, error);
//   }
// };

// module.exports = { getPostComments, createComment, updateComment, deleteComment };
