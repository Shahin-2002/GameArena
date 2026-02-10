import express from "express";
import { redeemRechargeCode } from "../controllers/recharge.controller.js";
import { auth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/redeem", auth, redeemRechargeCode);

export default router;
