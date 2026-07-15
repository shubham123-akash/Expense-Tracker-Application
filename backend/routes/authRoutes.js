import express from "express";
import { getCurrentUser, Login, Register, updatePassword, updateProfile } from "../controllers/authController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.route("/register").post(Register);
router.route("/login").post(Login);

// protected routes
router.route("/me").get(isAuthenticated, getCurrentUser);
router.route("/profile").put(isAuthenticated, updateProfile);
router.route("/password").put(isAuthenticated, updatePassword);

export default router;