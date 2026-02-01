import express from "express";
import {
  addMessage,
  createTicket,
  getMyTicket,
  listMyTickets,
} from "../controllers/ticket.controller.js";
import { auth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", auth, createTicket);
router.get("/my", auth, listMyTickets);
router.get("/:id", auth, getMyTicket);
router.post("/:id/messages", auth, addMessage);

export default router;
