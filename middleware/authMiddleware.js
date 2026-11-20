const jwt = require("jsonwebtoken");
const User = require("../models/usermodel");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Send a Bearer token.",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ success: false, message: "JWT_SECRET is not configured" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: "The account for this token no longer exists" });
    }

    req.user = user;
    return next();
  } catch (error) {
    const message = error.name === "TokenExpiredError"
      ? "Your session has expired. Please log in again."
      : "Invalid authentication token";
    return res.status(401).json({ success: false, message });
  }
};

module.exports = protect;
