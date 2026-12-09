const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  login,
  register,
  getMe,
  createUser,
  getUsers,
  updateUserRole,
} = require("../controllers/authController");

const {
  requireAuth,
  allowRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Try again later.",
  },
});

// Authentication module status
router.get("/", (req, res) => {
  res.json({
    success: true,
    module: "AUTH",
    authentication: "ACTIVE",
    authorization: "RBAC_ENABLED",
  });
});

// Public login
console.log("Registration route check:", {
  registerLimiter: typeof registerLimiter,
  register: typeof register,
  login: typeof login
});
router.post("/login", loginLimiter, login);

// Public citizen registration
router.post("/register", registerLimiter, register);

// Authenticated user profile
router.get("/me", requireAuth, getMe);

// Admin-only user management
router.get("/users", requireAuth, allowRoles("admin"), getUsers);
router.post("/users", requireAuth, allowRoles("admin"), createUser);

router.patch(
  "/users/:id/role",
  requireAuth,
  allowRoles("admin"),
  updateUserRole
);

module.exports = router;