const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "config.env") });
const connectDB = require("./config/db");

const express = require("express");
const cors = require("cors");



const userRoutes = require("./routes/users");
const postRoutes = require("./routes/posts");
const authRoutes = require("./routes/auth");
const commentRoutes = require("./routes/comments");


const app = express();

// middleware
app.use(express.json());
app.use(cors());

// routes
app.use("/api/v1/auth", authRoutes);
app.use("/api", commentRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/posts", postRoutes);

app.use((error, req, res, next) => {
  if (error instanceof require("multer").MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Image is too large. Maximum file size is 5 MB."
        : error.message;

    return res.status(400).json({
      success: false,
      message,
    });
  }

  if (error.message && error.message.startsWith("Unsupported image type")) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
});

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Fieldnotes Blog is running",
  });
});

// server starting after database connection
const startServer = async () => {
  try {
    await connectDB();

    const port = process.env.PORT || 3000;

    app.listen(port, () => {
      console.log(`Server is active on localhost:${port}`);
    });
  } catch (error) {
    console.error("Server startupfailed:", error.message);
    process.exit(1);
  }
};

startServer();
