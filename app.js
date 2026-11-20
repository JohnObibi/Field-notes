const express = require("express");
const dotenv = require("dotenv");
const path = require("path");

const connectDB = require("./config/db");

const userRoutes = require("./routes/users");
const postRoutes = require("./routes/posts");
const authRoutes = require("./routes/auth");
const commentRoutes = require("./routes/comments");

dotenv.config({ path: path.join(__dirname, "config.env") });

const app = express();

// middleware
app.use(express.json());

// routes
app.use("/api/auth", authRoutes);
app.use("/api", commentRoutes);
app.use("/api/v1/users", userRoutes);
// Main blog API used by the Fieldnotes frontend.
app.use("/api/posts", postRoutes);

// Keep the earlier versioned URL working for existing Postman collections.
app.use("/api/v1/posts", postRoutes);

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
