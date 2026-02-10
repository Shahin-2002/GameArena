import { Router } from "express";
import { getLeaderboard } from "../controllers/scoreboard.controller.js";
import { optionalAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/leaderboard", optionalAuth, getLeaderboard);

export default router;
