const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [150, "Title cannot be longer than 150 characters"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
    },
    // Stores the _id of a document in the "users" collection.
    // ref: "User" must match the name used in models/usermodel.js
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Author is required"],
    },
    tags: {
      type: [String],
      default: [],
      set: (tags) => tags.map((t) => String(t).trim().toLowerCase()),
    },
    published: {
      type: Boolean,
      default: true,
    },
    // Public HTTPS URL returned by Cloudinary. Kept as a string for compatibility.
    image: {
      type: String,
      default: "",
      trim: true,
    },
    // Cloudinary identifier, used to replace or delete the stored image.
    imagePublicId: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

// Speeds up "all posts by this author, newest first"
postSchema.index({ author: 1, createdAt: -1 });

const Post = mongoose.model("Post", postSchema);

module.exports = Post;
