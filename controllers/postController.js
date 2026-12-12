const cloudinary = require("../config/cloudinary");
const mongoose = require("mongoose");
const Post = require("../models/postmodel");
const Comment = require("../models/commentmodel");

// Only these fields can be supplied or changed by a client.
// In particular, author is never accepted from req.body.
const POST_FIELDS = ["title", "content", "tags", "published", "image"];
const AUTHOR_FIELDS = "name";

const pick = (source, allowedFields) =>
  Object.fromEntries(
    allowedFields
      .filter((field) => source[field] !== undefined)
      .map((field) => [field, source[field]]),
  );

const isAdmin = (user) => user?.role === "admin";
const isOwner = (post, user) =>
  post.author?._id
    ? post.author._id.toString() === user?._id.toString()
    : post.author?.toString() === user?._id.toString();

const sendError = (res, error) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ success: false, message: error.message });
  }

  console.error("Post controller error:", error);
  return res.status(500).json({
    success: false,
    message: "An unexpected error occurred while processing the post request",
  });
};

const uploadImageToCloudinary = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "fieldnotes/posts",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"],
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    stream.end(file.buffer);
  });

const deleteCloudinaryImage = async (publicId) => {
  if (publicId) {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });
  }
};

// GET /api/v1/posts?page=1&limit=10&author=<userId>
// Public users can only see published posts.
const getAllPosts = async (req, res) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 10, 1),
      50,
    );
    const filter = { published: true };

    if (req.query.author) {
      if (!mongoose.isValidObjectId(req.query.author)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid author ID" });
      }
      filter.author = req.query.author;
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("author", AUTHOR_FIELDS)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Post.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: posts.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: posts,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// GET /api/v1/posts/:id
// An unpublished post is visible only to its author or an admin.
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      "author",
      AUTHOR_FIELDS,
    );

    if (!post) {
      return res
        .status(404)
        .json({ success: false, message: "Post not found" });
    }

    if (!post.published && !isOwner(post, req.user) && !isAdmin(req.user)) {
      return res
        .status(404)
        .json({ success: false, message: "Post not found" });
    }

    return res.status(200).json({ success: true, data: post });
  } catch (error) {
    return sendError(res, error);
  }
};

// POST /api/v1/posts — authentication required.
// The author is taken from the verified JWT user, never from the request body.
const createPost = async (req, res) => {
  try {
    const postData = pick(req.body || {}, POST_FIELDS);
    if (req.file) {
      const uploaded = await uploadImageToCloudinary(req.file);

      postData.image = uploaded.url;
      postData.imagePublicId = uploaded.publicId;
    }
    const post = await Post.create({ ...postData, author: req.user._id });
    await post.populate("author", AUTHOR_FIELDS);

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// PATCH /api/v1/posts/:id — only the author or an admin can update.
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res
        .status(404)
        .json({ success: false, message: "Post not found" });
    }

    if (!isOwner(post, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this post",
      });
    }

    const updateData = pick(req.body || {}, POST_FIELDS);

    let previousImagePublicId = "";

    if (req.file) {
      const uploaded = await uploadImageToCloudinary(req.file);

      previousImagePublicId = post.imagePublicId;

      updateData.image = uploaded.url;
      updateData.imagePublicId = uploaded.publicId;
    }

    post.set(updateData);
    await post.save();

    if (previousImagePublicId) {
      try {
        await deleteCloudinaryImage(previousImagePublicId);
      } catch (cleanupError) {
        console.error(
          "Could not delete replaced Cloudinary image:",
          cleanupError.message,
        );
      }
    }
    await post.populate("author", AUTHOR_FIELDS);

    return res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: post,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// DELETE /api/posts/:id — only the author or an admin can delete.
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res
        .status(404)
        .json({ success: false, message: "Post not found" });
    }

    if (!isOwner(post, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this post",
      });
    }

    // Remove the discussion thread when its parent post is permanently deleted.
    if (post.imagePublicId) {
      try {
        await deleteCloudinaryImage(post.imagePublicId);
      } catch (cleanupError) {
        console.error(
          "Could not delete Cloudinary image:",
          cleanupError.message,
        );
      }
    }
    return res
      .status(200)
      .json({ success: true, message: "Post deleted successfully" });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};
