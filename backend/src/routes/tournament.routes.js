import express from "express";
import {
  createRegistration,
  getTournament,
  listTournaments,
  listMyRegistrations,
} from "../controllers/tournament.controller.js";
import { auth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", listTournaments);
router.get("/my-registrations", auth, listMyRegistrations);
router.get("/:id", getTournament);
router.post("/:id/register", auth, createRegistration);

export default router;
