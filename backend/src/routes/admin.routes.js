import express from "express";
import {
  creditUserWallet,
  createUserByAdmin,
  deleteUserByAdmin,
  listUsers,
  listRecentUsers,
  setUserBanStatus,
  updateUserScore,
  updateUserRole,
} from "../controllers/admin.controller.js";
import {
  createRechargeCode,
  deleteRechargeCode,
  listRechargeCodes,
} from "../controllers/recharge.controller.js";
import {
  createTournament,
  listAdminTournaments,
  listTournamentRegistrations,
  updateTournament,
  updateRegistrationStatus,
} from "../controllers/tournament.controller.js";
import {
  addSupportMessage,
  getTicketByAdmin,
  listAllTickets,
} from "../controllers/ticket.controller.js";
import { listAdminNotifications } from "../controllers/notification.controller.js";
import { auth, requireAdmin, requireSuperAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(auth, requireAdmin);

router.get("/users", listUsers);
router.get("/users/recent", listRecentUsers);
router.post("/users", createUserByAdmin);
router.patch("/users/:id/ban", setUserBanStatus);
router.patch("/users/:id/role", requireSuperAdmin, updateUserRole);
router.patch("/users/:id/wallet/credit", requireSuperAdmin, creditUserWallet);
router.patch("/users/:id/scores", updateUserScore);
router.delete("/users/:id", deleteUserByAdmin);
router.post("/recharge-codes", createRechargeCode);
router.get("/recharge-codes", listRechargeCodes);
router.delete("/recharge-codes/:id", deleteRechargeCode);

router.get("/tickets", listAllTickets);
router.get("/tickets/:id", getTicketByAdmin);
router.post("/tickets/:id/reply", addSupportMessage);

router.get("/notifications", listAdminNotifications);


router.get("/tournaments", listAdminTournaments);
router.post("/tournaments", createTournament);
router.patch("/tournaments/:id", updateTournament);
router.get("/tournaments/:id/registrations", listTournamentRegistrations);
router.patch(
  "/tournaments/:id/registrations/:registrationId",
  updateRegistrationStatus,
);

export default router;
