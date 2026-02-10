import User from "../models/User.js";

const scoreFields = ["plato", "pubg", "cod", "clashRoyale", "clashOfClans"];

const resolveField = (tab) => {
  if (tab === "total") return "total";
  if (scoreFields.includes(tab)) return tab;
  return "total";
};

const buildScore = (scores = {}, field) => {
  if (field === "total") {
    if (Number.isFinite(Number(scores?.total))) {
      return Number(scores.total);
    }
    return scoreFields.reduce((sum, key) => sum + Number(scores?.[key] || 0), 0);
  }
  return Number(scores?.[field] || 0);
};

export const getLeaderboard = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
    const field = resolveField(req.query.tab);
    const filter = { isBanned: { $ne: true } };
    const sortKey = `scores.${field}`;

    const [topUsers, totalParticipants] = await Promise.all([
      User.find(filter)
        .select("displayName username scores avatarUrl")
        .sort({ [sortKey]: -1 })
        .limit(limit),
      User.countDocuments(filter),
    ]);

    let userRank = null;
    let userScore = null;
    const viewerId = req.user?.id || null;

    if (viewerId) {
      const viewer = await User.findById(viewerId).select("scores isBanned");
      if (viewer && !viewer.isBanned) {
        userScore = buildScore(viewer.scores, field);
        const higherCount = await User.countDocuments({
          ...filter,
          [sortKey]: { $gt: userScore },
        });
        userRank = higherCount + 1;
      }
    }

    const items = topUsers.map((user) => ({
      id: user.id,
      name: user.displayName || user.username || "کاربر",
      score: buildScore(user.scores, field),
      avatarUrl: user.avatarUrl || "",
    }));

    return res.status(200).json({
      tab: field,
      items,
      totalParticipants,
      userRank,
      userScore,
      viewerId,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای داخلی سرور" });
  }
};
