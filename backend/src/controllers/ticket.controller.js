import Ticket from "../models/Ticket.js";
import Notification from "../models/Notification.js";

const SUBJECT_MIN = 3;
const SUBJECT_MAX = 200;
const MESSAGE_MIN = 1;
const MESSAGE_MAX = 4000;

const normalizeText = (value) =>
  typeof value === "string" ? value.trim() : "";

export const createTicket = async (req, res) => {
  try {
    const name = normalizeText(req.body?.name);
    const email = normalizeText(req.body?.email);
    const subject = normalizeText(req.body?.subject);
    const message = normalizeText(req.body?.message);

    if (!subject || subject.length < SUBJECT_MIN || subject.length > SUBJECT_MAX) {
      return res.status(400).json({ message: "????? ??????? ???" });
    }

    if (!message || message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) {
      return res.status(400).json({ message: "??? ???? ??????? ???" });
    }

    const ticket = await Ticket.create({
      user: req.user.id,
      name: name || req.user?.username || "",
      email: email || req.user?.email || "",
      subject,
      status: "OPEN",
      messages: [{ sender: "USER", body: message }],
      lastMessageAt: new Date(),
    });

    await Notification.deleteMany({
      type: "TICKET",
      ticket: ticket._id,
      status: "OPEN",
    });
    await Notification.create({
      type: "TICKET",
      ticket: ticket._id,
      user: req.user.id,
    });

    return res.status(201).json({
      message: "???? ?? ?????? ??? ??",
      ticket: {
        id: ticket._id,
        subject: ticket.subject,
        status: ticket.status,
        createdAt: ticket.createdAt,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const listMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({ user: req.user.id })
      .sort({ updatedAt: -1 })
      .select({
        subject: 1,
        status: 1,
        lastMessageAt: 1,
        updatedAt: 1,
        createdAt: 1,
        messages: { $slice: -1 },
      })
      .lean();

    const normalized = tickets.map((ticket) => ({
      id: ticket._id,
      subject: ticket.subject,
      status: ticket.status,
      lastMessageAt: ticket.lastMessageAt,
      updatedAt: ticket.updatedAt,
      createdAt: ticket.createdAt,
      lastMessage: ticket.messages?.[0] || null,
    }));

    return res.status(200).json({ tickets: normalized });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const getMyTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const ticket = await Ticket.findOne({ _id: id, user: req.user.id }).lean();

    if (!ticket) {
      return res.status(404).json({ message: "???? ???? ???" });
    }

    return res.status(200).json({
      ticket: {
        id: ticket._id,
        subject: ticket.subject,
        status: ticket.status,
        name: ticket.name,
        email: ticket.email,
        messages: ticket.messages || [],
        lastMessageAt: ticket.lastMessageAt,
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const addMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const body = normalizeText(req.body?.message);

    if (!body || body.length < MESSAGE_MIN || body.length > MESSAGE_MAX) {
      return res.status(400).json({ message: "??? ???? ??????? ???" });
    }

    const ticket = await Ticket.findOne({ _id: id, user: req.user.id });

    if (!ticket) {
      return res.status(404).json({ message: "???? ???? ???" });
    }

    ticket.messages.push({ sender: "USER", body });
    ticket.lastMessageAt = new Date();
    if (ticket.status === "ANSWERED") {
      ticket.status = "OPEN";
    }

    await ticket.save();

    await Notification.deleteMany({
      type: "TICKET",
      ticket: ticket._id,
      status: "OPEN",
    });
    await Notification.create({
      type: "TICKET",
      ticket: ticket._id,
      user: req.user.id,
    });

    return res.status(200).json({
      message: "???? ??? ??",
      ticket: {
        id: ticket._id,
        status: ticket.status,
        lastMessageAt: ticket.lastMessageAt,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const listAllTickets = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const status = normalizeText(req.query.status);
    const search = normalizeText(req.query.search);

    const filter = {};
    if (status) {
      filter.status = status.toUpperCase();
    }
    if (search) {
      filter.$or = [
        { subject: { $regex: search, $options: "i" } },
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [tickets, totalTickets] = await Promise.all([
      Ticket.find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select({
          subject: 1,
          status: 1,
          name: 1,
          email: 1,
          lastMessageAt: 1,
          updatedAt: 1,
          createdAt: 1,
          messages: { $slice: -1 },
        })
        .populate("user", "username email displayName userCode")
        .lean(),
      Ticket.countDocuments(filter),
    ]);

    const normalized = tickets.map((ticket) => ({
      id: ticket._id,
      subject: ticket.subject,
      status: ticket.status,
      name: ticket.name,
      email: ticket.email,
      user: ticket.user
        ? {
            id: ticket.user._id,
            username: ticket.user.username,
            email: ticket.user.email,
            displayName: ticket.user.displayName,
            userCode: ticket.user.userCode,
          }
        : null,
      lastMessageAt: ticket.lastMessageAt,
      updatedAt: ticket.updatedAt,
      createdAt: ticket.createdAt,
      lastMessage: ticket.messages?.[0] || null,
    }));

    return res.status(200).json({
      tickets: normalized,
      totalTickets,
      page,
      totalPages: Math.ceil(totalTickets / limit) || 1,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const getTicketByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const ticket = await Ticket.findById(id)
      .populate("user", "username email displayName userCode")
      .lean();

    if (!ticket) {
      return res.status(404).json({ message: "???? ???? ???" });
    }

    return res.status(200).json({
      ticket: {
        id: ticket._id,
        subject: ticket.subject,
        status: ticket.status,
        name: ticket.name,
        email: ticket.email,
        user: ticket.user
          ? {
              id: ticket.user._id,
              username: ticket.user.username,
              email: ticket.user.email,
              displayName: ticket.user.displayName,
              userCode: ticket.user.userCode,
            }
          : null,
        messages: ticket.messages || [],
        lastMessageAt: ticket.lastMessageAt,
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const addSupportMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const body = normalizeText(req.body?.message);

    if (!body || body.length < MESSAGE_MIN || body.length > MESSAGE_MAX) {
      return res.status(400).json({ message: "??? ???? ??????? ???" });
    }

    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return res.status(404).json({ message: "???? ???? ???" });
    }

    const newMessage = {
      sender: "SUPPORT",
      body,
      createdAt: new Date(),
    };

    ticket.messages.push(newMessage);
    ticket.lastMessageAt = new Date();
    if (ticket.status !== "CLOSED") {
      ticket.status = "ANSWERED";
    }

    await ticket.save();

    await Notification.deleteMany({
      type: "TICKET",
      ticket: ticket._id,
      status: "OPEN",
    });

    return res.status(200).json({
      message: "???? ????? ??",
      ticket: {
        id: ticket._id,
        status: ticket.status,
        lastMessageAt: ticket.lastMessageAt,
        lastMessage: newMessage,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};
