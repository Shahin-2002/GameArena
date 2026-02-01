import Notification from "../models/Notification.js";

const normalizeText = (value) =>
  typeof value === "string" ? value.trim() : "";

export const listAdminNotifications = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const status = normalizeText(req.query.status).toUpperCase();

    const filter = {};
    if (status && status !== "ALL") {
      filter.status = status;
    } else if (!status) {
      filter.status = "OPEN";
    }

    const [notifications, totalOpen] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate("ticket", "subject status lastMessageAt createdAt")
        .populate(
          "registration",
          "status teamName phoneNumber gameId entryFee createdAt",
        )
        .populate("tournament", "title game startAt")
        .populate("user", "username email displayName userCode")
        .lean(),
      Notification.countDocuments({ status: "OPEN" }),
    ]);

    const normalized = notifications.map((notification) => ({
      id: notification._id,
      type: notification.type,
      status: notification.status,
      createdAt: notification.createdAt,
      ticket: notification.ticket
        ? {
            id: notification.ticket._id,
            subject: notification.ticket.subject,
            status: notification.ticket.status,
            lastMessageAt: notification.ticket.lastMessageAt,
            createdAt: notification.ticket.createdAt,
          }
        : null,
      registration: notification.registration
        ? {
            id: notification.registration._id,
            status: notification.registration.status,
            teamName: notification.registration.teamName,
            phoneNumber: notification.registration.phoneNumber,
            gameId: notification.registration.gameId,
            entryFee: notification.registration.entryFee,
            createdAt: notification.registration.createdAt,
          }
        : null,
      tournament: notification.tournament
        ? {
            id: notification.tournament._id,
            title: notification.tournament.title,
            game: notification.tournament.game,
            startAt: notification.tournament.startAt,
          }
        : null,
      user: notification.user
        ? {
            id: notification.user._id,
            username: notification.user.username,
            email: notification.user.email,
            displayName: notification.user.displayName,
            userCode: notification.user.userCode,
          }
        : null,
    }));

    return res.status(200).json({
      notifications: normalized,
      totalOpen,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};
