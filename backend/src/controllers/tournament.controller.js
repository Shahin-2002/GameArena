import Tournament from "../models/Tournament.js";
import TournamentRegistration from "../models/TournamentRegistration.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

const normalizeText = (value) =>
  typeof value === "string" ? value.trim() : "";

const normalizeStatus = (value) => normalizeText(value).toUpperCase();

const buildFilledMap = async (tournamentIds) => {
  if (!tournamentIds.length) return {};

  const grouped = await TournamentRegistration.aggregate([
    {
      $match: {
        tournament: { $in: tournamentIds },
        status: { $in: ["PENDING", "APPROVED"] },
      },
    },
    {
      $group: {
        _id: "$tournament",
        count: { $sum: 1 },
      },
    },
  ]);

  return grouped.reduce((acc, item) => {
    acc[item._id.toString()] = item.count;
    return acc;
  }, {});
};

const normalizeTournament = (tournament, filledCount = 0) => ({
  id: tournament._id,
  title: tournament.title,
  game: tournament.game,
  format: tournament.format,
  entryFee: tournament.entryFee,
  entryType: tournament.entryType,
  prize: tournament.prize,
  prizeType: tournament.prizeType,
  winnersCount: tournament.winnersCount,
  prizes: tournament.prizes || [],
  startAt: tournament.startAt,
  status: tournament.status,
  slots: tournament.slots,
  level: tournament.level,
  organizer: tournament.organizer,
  description: tournament.description,
  filled: filledCount,
  createdAt: tournament.createdAt,
  updatedAt: tournament.updatedAt,
});

const normalizeEntryType = (value) => normalizeText(value).toUpperCase();

const normalizePrizeType = (value) => normalizeText(value).toUpperCase();

const normalizePrizes = (rawPrizes, winnersCount) => {
  if (!Array.isArray(rawPrizes)) return [];
  const seen = new Set();
  const prizes = rawPrizes
    .map((item) => ({
      place: Number(item?.place),
      amount: Number(item?.amount),
    }))
    .filter(
      (item) =>
        Number.isFinite(item.place) &&
        item.place >= 1 &&
        item.place <= 3 &&
        Number.isFinite(item.amount) &&
        item.amount > 0 &&
        !seen.has(item.place) &&
        seen.add(item.place),
    )
    .sort((a, b) => a.place - b.place);

  if (Number.isFinite(winnersCount) && winnersCount > 0) {
    const required = new Set(
      Array.from({ length: winnersCount }, (_, i) => i + 1),
    );
    prizes.forEach((p) => required.delete(p.place));
    if (required.size > 0) {
      return null;
    }
  }

  return prizes;
};

export const listTournaments = async (req, res) => {
  try {
    const search = normalizeText(req.query.search);
    const game = normalizeText(req.query.game);
    const status = normalizeStatus(req.query.status);

    const filter = {};
    if (status) {
      filter.status = status;
    } else {
      filter.status = { $nin: ["DRAFT", "ARCHIVED"] };
    }
    if (game) {
      filter.game = game;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { game: { $regex: search, $options: "i" } },
        { organizer: { $regex: search, $options: "i" } },
      ];
    }

    const tournaments = await Tournament.find(filter)
      .sort({ startAt: 1 })
      .lean();
    const filledMap = await buildFilledMap(tournaments.map((t) => t._id));

    return res.status(200).json({
      tournaments: tournaments.map((t) =>
        normalizeTournament(t, filledMap[t._id.toString()] || 0),
      ),
    });
  } catch (error) {
    console.error(error);
    if (error?.code === 11000) {
      return res.status(400).json({ message: "???? ?? ??? ??????? ??????? ????????" });
    }
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const getTournament = async (req, res) => {
  try {
    const { id } = req.params;
    const tournament = await Tournament.findById(id).lean();
    if (!tournament || tournament.status === "DRAFT") {
      return res.status(404).json({ message: "??????? ???? ???" });
    }
    const filledMap = await buildFilledMap([tournament._id]);

    return res.status(200).json({
      tournament: normalizeTournament(
        tournament,
        filledMap[tournament._id.toString()] || 0,
      ),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const listAdminTournaments = async (req, res) => {
  try {
    const tournaments = await Tournament.find({})
      .sort({ createdAt: -1 })
      .lean();
    const filledMap = await buildFilledMap(tournaments.map((t) => t._id));

    return res.status(200).json({
      tournaments: tournaments.map((t) =>
        normalizeTournament(t, filledMap[t._id.toString()] || 0),
      ),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const createTournament = async (req, res) => {
  try {
    const title = normalizeText(req.body?.title);
    const game = normalizeText(req.body?.game);
    const format = normalizeText(req.body?.format);
    const prize = normalizeText(req.body?.prize);
    const entryType = normalizeEntryType(req.body?.entryType) || "PAID";
    const prizeType = normalizePrizeType(req.body?.prizeType) || "CASH";
    const level = normalizeText(req.body?.level);
    const organizer = normalizeText(req.body?.organizer);
    const description = normalizeText(req.body?.description);
    const status = normalizeStatus(req.body?.status) || "OPEN";
    const startAt = new Date(req.body?.startAt);
    const entryFee = Number(req.body?.entryFee);
    const slots = Number(req.body?.slots);
    const winnersCount = Number(req.body?.winnersCount || 1);
    const prizes = normalizePrizes(req.body?.prizes, winnersCount);

    if (!title || title.length < 3) {
      return res.status(400).json({ message: "????? ?????? ???" });
    }
    if (!game || game.length < 2) {
      return res.status(400).json({ message: "???? ?????? ???" });
    }
    if (!["PAID", "FREE"].includes(entryType)) {
      return res.status(400).json({ message: "????? ????? ??????? ???" });
    }
    if (!["CASH", "SCORE"].includes(prizeType)) {
      return res.status(400).json({ message: "????? ????? ??????? ???" });
    }
    if (!Number.isFinite(entryFee) || entryFee < 0) {
      return res.status(400).json({ message: "????? ????? ??????? ???" });
    }
    if (entryType === "FREE" && entryFee !== 0) {
      return res.status(400).json({ message: "????? ????? ??????? ???" });
    }
    if (!Number.isFinite(winnersCount) || winnersCount < 1 || winnersCount > 3) {
      return res.status(400).json({ message: "????? ??????? ???" });
    }
    if (prizes === null) {
      return res.status(400).json({ message: "????? ??????? ???" });
    }
    if (!Number.isFinite(slots) || slots < 2) {
      return res.status(400).json({ message: "????? ??????? ???" });
    }
    if (Number.isNaN(startAt.getTime())) {
      return res.status(400).json({ message: "????? ???? ??????? ???" });
    }

    const tournament = await Tournament.create({
      title,
      game,
      format,
      entryFee: entryType === "FREE" ? 0 : entryFee,
      entryType,
      prize,
      prizeType,
      winnersCount,
      prizes,
      startAt,
      status: ["OPEN", "CLOSED", "DRAFT", "ARCHIVED"].includes(status)
        ? status
        : "OPEN",
      slots,
      level,
      organizer,
      description,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      message: "??????? ?? ?????? ????? ??",
      tournament: normalizeTournament(tournament, 0),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const updateTournament = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = {};

    if (req.body?.title !== undefined) payload.title = normalizeText(req.body.title);
    if (req.body?.game !== undefined) payload.game = normalizeText(req.body.game);
    if (req.body?.format !== undefined) payload.format = normalizeText(req.body.format);
    if (req.body?.prize !== undefined) payload.prize = normalizeText(req.body.prize);
    if (req.body?.entryType !== undefined) {
      const entryType = normalizeEntryType(req.body.entryType);
      if (!["PAID", "FREE"].includes(entryType)) {
        return res.status(400).json({ message: "????? ??????? ???" });
      }
      payload.entryType = entryType;
      if (entryType === "FREE") {
        payload.entryFee = 0;
      }
    }
    if (req.body?.prizeType !== undefined) {
      const prizeType = normalizePrizeType(req.body.prizeType);
      if (!["CASH", "SCORE"].includes(prizeType)) {
        return res.status(400).json({ message: "????? ??????? ???" });
      }
      payload.prizeType = prizeType;
    }
    if (req.body?.winnersCount !== undefined) {
      const winnersCount = Number(req.body.winnersCount);
      if (!Number.isFinite(winnersCount) || winnersCount < 1 || winnersCount > 3) {
        return res.status(400).json({ message: "????? ??????? ???" });
      }
      payload.winnersCount = winnersCount;
    }
    if (req.body?.prizes !== undefined) {
      const winnersCount = Number.isFinite(payload.winnersCount)
        ? payload.winnersCount
        : Number.isFinite(Number(req.body?.winnersCount))
          ? Number(req.body?.winnersCount)
          : undefined;
      const normalized = normalizePrizes(req.body.prizes, winnersCount);
      if (normalized === null) {
        return res.status(400).json({ message: "????? ??????? ???" });
      }
      payload.prizes = normalized;
    }
    if (req.body?.level !== undefined) payload.level = normalizeText(req.body.level);
    if (req.body?.organizer !== undefined)
      payload.organizer = normalizeText(req.body.organizer);
    if (req.body?.description !== undefined)
      payload.description = normalizeText(req.body.description);
    if (req.body?.status !== undefined) {
      const nextStatus = normalizeStatus(req.body.status);
      if (!["OPEN", "CLOSED", "DRAFT", "ARCHIVED"].includes(nextStatus)) {
        return res.status(400).json({ message: "????? ??????? ???" });
      }
      payload.status = nextStatus;
    }

    if (req.body?.entryFee !== undefined) {
      const entryFee = Number(req.body.entryFee);
      if (!Number.isFinite(entryFee) || entryFee < 0) {
        return res.status(400).json({ message: "????? ????? ??????? ???" });
      }
      if (payload.entryType === "FREE") {
        payload.entryFee = 0;
      } else {
        payload.entryFee = entryFee;
      }
    }

    if (req.body?.slots !== undefined) {
      const slots = Number(req.body.slots);
      if (!Number.isFinite(slots) || slots < 2) {
        return res.status(400).json({ message: "????? ??????? ???" });
      }
      payload.slots = slots;
    }

    if (req.body?.startAt !== undefined) {
      const startAt = new Date(req.body.startAt);
      if (Number.isNaN(startAt.getTime())) {
        return res.status(400).json({ message: "????? ???? ??????? ???" });
      }
      payload.startAt = startAt;
    }

    const tournament = await Tournament.findByIdAndUpdate(id, payload, {
      new: true,
    }).lean();

    if (!tournament) {
      return res.status(404).json({ message: "??????? ???? ???" });
    }

    const filledMap = await buildFilledMap([tournament._id]);

    return res.status(200).json({
      message: "??????? ????????? ??",
      tournament: normalizeTournament(
        tournament,
        filledMap[tournament._id.toString()] || 0,
      ),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const listTournamentRegistrations = async (req, res) => {
  try {
    const { id } = req.params;
    const registrations = await TournamentRegistration.find({
      tournament: id,
    })
      .sort({ createdAt: -1 })
      .populate("user", "username email displayName userCode")
      .lean();

    return res.status(200).json({
      registrations: registrations.map((registration) => ({
        id: registration._id,
        status: registration.status,
        teamName: registration.teamName,
        phoneNumber: registration.phoneNumber,
        gameId: registration.gameId,
        entryFee: registration.entryFee,
        createdAt: registration.createdAt,
        user: registration.user
          ? {
              id: registration.user._id,
              username: registration.user.username,
              email: registration.user.email,
              displayName: registration.user.displayName,
              userCode: registration.user.userCode,
            }
          : null,
      })),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const listMyRegistrations = async (req, res) => {
  try {
    const registrations = await TournamentRegistration.find({
      user: req.user.id,
    })
      .sort({ createdAt: -1 })
      .populate("tournament")
      .lean();

    return res.status(200).json({
      registrations: registrations.map((registration) => ({
        id: registration._id,
        status: registration.status,
        teamName: registration.teamName,
        phoneNumber: registration.phoneNumber,
        gameId: registration.gameId,
        entryFee: registration.entryFee,
        createdAt: registration.createdAt,
        tournament: registration.tournament
          ? {
              id: registration.tournament._id,
              title: registration.tournament.title,
              game: registration.tournament.game,
              format: registration.tournament.format,
              startAt: registration.tournament.startAt,
              level: registration.tournament.level,
              prize: registration.tournament.prize,
              entryType: registration.tournament.entryType,
              prizeType: registration.tournament.prizeType,
              winnersCount: registration.tournament.winnersCount,
              prizes: registration.tournament.prizes || [],
              status: registration.tournament.status,
            }
          : null,
      })),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const updateRegistrationStatus = async (req, res) => {
  try {
    const { id, registrationId } = req.params;
    const status = normalizeStatus(req.body?.status);

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ message: "????? ??????? ???" });
    }

    const registration = await TournamentRegistration.findOne({
      _id: registrationId,
      tournament: id,
    });

    if (!registration) {
      return res.status(404).json({ message: "??????? ???? ???" });
    }

    if (registration.status === status) {
      return res.status(200).json({
        message: "??????? ????????? ??",
        registration: {
          id: registration._id,
          status: registration.status,
        },
      });
    }

    if (registration.status === "REJECTED") {
      return res.status(400).json({ message: "??????? ???? ????? ????" });
    }

    if (status === "REJECTED") {
      const user = await User.findById(registration.user);
      if (user) {
        user.wallet.balance += registration.entryFee;
        user.walletHistory.push({ amount: registration.entryFee });
        await user.save();
      }

      await registration.deleteOne();

      await Notification.deleteMany({
        type: "TOURNAMENT_REGISTRATION",
        registration: registrationId,
        status: "OPEN",
      });

      return res.status(200).json({
        message: "??????? ??? ??",
        registration: {
          id: registration._id,
          status: "REJECTED",
        },
      });
    }

    registration.status = status;
    await registration.save();

    await Notification.deleteMany({
      type: "TOURNAMENT_REGISTRATION",
      registration: registrationId,
      status: "OPEN",
    });

    return res.status(200).json({
      message: "??????? ????????? ??",
      registration: {
        id: registration._id,
        status: registration.status,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};

export const createRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const teamName = normalizeText(req.body?.teamName);
    const phoneNumber = normalizeText(req.body?.phoneNumber);
    const gameId = normalizeText(req.body?.gameId);

    if (!teamName || teamName.length < 2) {
      return res.status(400).json({ message: "??? ??? ?????? ???" });
    }
    if (!phoneNumber || phoneNumber.length < 8) {
      return res.status(400).json({ message: "????? ???? ?????? ???" });
    }
    if (!gameId || gameId.length < 2) {
      return res.status(400).json({ message: "????? ???? ?????? ???" });
    }

    const tournament = await Tournament.findById(id).lean();
    if (!tournament || tournament.status !== "OPEN") {
      return res.status(404).json({ message: "??????? ?? ????? ????" });
    }

    const filledCount = await TournamentRegistration.countDocuments({
      tournament: id,
      status: { $in: ["PENDING", "APPROVED"] },
    });
    if (filledCount >= tournament.slots) {
      return res.status(400).json({ message: "????? ??????? ????? ???" });
    }

    const duplicate = await TournamentRegistration.findOne({
      tournament: id,
      user: req.user.id,
      status: { $ne: "CANCELLED" },
    }).lean();
    if (duplicate) {
      return res.status(400).json({ message: "???? ?? ??? ??????? ??????? ????????" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ message: "????? ???? ???" });
    }

    if (tournament.entryFee > 0 && (user.wallet?.balance ?? 0) < tournament.entryFee) {
      return res.status(400).json({ message: "?????? ??? ??? ???? ????" });
    }

    if (tournament.entryFee > 0) {
      user.wallet.balance -= tournament.entryFee;
      user.walletHistory.push({ amount: -tournament.entryFee });
      await user.save();
    }

    const registration = await TournamentRegistration.create({
      tournament: id,
      user: req.user.id,
      teamName,
      phoneNumber,
      gameId,
      entryFee: tournament.entryFee,
    });

    await Notification.deleteMany({
      type: "TOURNAMENT_REGISTRATION",
      registration: registration._id,
      status: "OPEN",
    });
    await Notification.create({
      type: "TOURNAMENT_REGISTRATION",
      registration: registration._id,
      tournament: id,
      user: req.user.id,
    });

    return res.status(201).json({
      message: "??????? ?? ?????? ????? ??",
      registration: {
        id: registration._id,
        status: registration.status,
      },
      walletBalance: user.wallet.balance,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "???? ????? ????" });
  }
};
