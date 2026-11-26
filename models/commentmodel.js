// const mongoose = require("mongoose");

// const commentSchema = new mongoose.Schema(
//   {
//     post: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Post",
//       required: [true, "A comment must belong to a post"],
//       index: true,
//     },
//     // The user is taken from the verified JWT, never from the request body.
//     user: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: [true, "A comment must have an author"],
//     },
//     content: {
//       type: String,
//       required: [true, "Comment content is required"],
//       trim: true,
//       minlength: [1, "Comment cannot be empty"],
//       maxlength: [2000, "Comment cannot exceed 2,000 characters"],
//     },
//     // Null for a top-level comment; an ObjectId for a reply.
//     // Replies can themselves receive replies.
//     parentComment: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Comment",
//       default: null,
//     },
//   },
//   { timestamps: true }
// );

// commentSchema.index({ post: 1, createdAt: 1 });
// commentSchema.index({ user: 1, createdAt: -1 });

// module.exports = mongoose.model("Comment", commentSchema);
