import express from "express";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { getDashboardOverview } from "../controllers/dashboardController.js";

const router = express.Router();

router.route("/").get(isAuthenticated, getDashboardOverview);

export default router;