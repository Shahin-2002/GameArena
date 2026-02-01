import bcrypt from "bcrypt";
import User from "../models/User.js";

const safeUserSelect =
  "username email displayName role isBanned wallet userCode scores";

const scoreFields = [
  "plato",
  "pubg",
  "cod",
  "clashRoyale",
  "clashOfClans",
];

const sumScores = (scores = {}) =>
  scoreFields.reduce((total, field) => total + Number(scores?.[field] || 0), 0);

export const listUsers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const search = req.query.search?.trim();
    const userCode = req.query.userCode?.trim();

    const filter = {};
    if (userCode) {
      filter.userCode = userCode;
    }
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select(`${safeUserSelect} userCode`)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    const usersNeedingCode = users.filter((user) => !user.userCode);
    if (usersNeedingCode.length > 0) {
      await Promise.all(usersNeedingCode.map((user) => user.save()));
    }

    return res.status(200).json({
      users,
      totalUsers,
      page,
      totalPages: Math.ceil(totalUsers / limit) || 1,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای داخلی سرور" });
  }
};

export const listRecentUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select(`${safeUserSelect} createdAt`)
      .sort({ createdAt: -1 })
      .limit(3);

    const usersNeedingCode = users.filter((user) => !user.userCode);
    if (usersNeedingCode.length > 0) {
      await Promise.all(usersNeedingCode.map((user) => user.save()));
    }

    return res.status(200).json({ users });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای داخلی سرور" });
  }
};

export const createUserByAdmin = async (req, res) => {
  try {
    const { username, email, password, displayName, phoneNumber, isAdmin } =
      req.body || {};

    const normalizedUsername = username?.trim();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedUsername || !normalizedEmail || !password) {
      return res
        .status(400)
        .json({ message: "نام کاربری، ایمیل و گذرواژه الزامی هستند" });
    }

    if (isAdmin && req.user?.role !== "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "دسترسی به این عملیات محدود است" });
    }

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });

    if (existing) {
      return res
        .status(409)
        .json({ message: "کاربری با این نام کاربری یا ایمیل قبلاً ثبت شده است" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: passwordHash,
      displayName: displayName?.trim() || undefined,
      phoneNumber: phoneNumber?.trim() || undefined,
      role: isAdmin ? "ADMIN" : "USER",
      emailVerified: true,
    });

    return res.status(201).json({
      message: "کاربر با موفقیت ایجاد شد",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        isBanned: user.isBanned,
        displayName: user.displayName,
      },
    });
  } catch (err) {
    console.error(err);
    if (err?.code === 11000) {
      return res
        .status(409)
        .json({ message: "کاربری با این نام کاربری یا ایمیل قبلاً ثبت شده است" });
    }
    if (err?.name === "ValidationError") {
      return res.status(400).json({ message: "داده‌های وارد شده معتبر نیستند" });
    }
    return res.status(500).json({ message: "خطای داخلی سرور" });
  }
};

export const setUserBanStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { ban, reason } = req.body || {};

    if (req.user?.id === id) {
      return res.status(400).json({ message: "نمی‌توانید خودتان را بن کنید" });
    }

    const target = await User.findById(id);
    if (!target) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }
    if (target.role === "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "سوپر ادمین نمی‌تواند بن شود" });
    }

    if (target.role === "ADMIN" && req.user?.role !== "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "ادمین نمی‌تواند بن شود" });
    }

    const shouldBan = Boolean(ban);
    target.isBanned = shouldBan;
    target.bannedAt = shouldBan ? new Date() : null;
    target.banReason = shouldBan ? reason?.trim() || null : null;
    await target.save();

    return res.status(200).json({
      message: shouldBan ? "کاربر بن شد" : "بن کاربر برداشته شد",
      user: {
        id: target._id,
        isBanned: target.isBanned,
        bannedAt: target.bannedAt,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const deleteUserByAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user?.id === id) {
      return res.status(400).json({ message: "نمی‌توانید خودتان را حذف کنید" });
    }

    const target = await User.findById(id);
    if (!target) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }
    if (target.role === "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "سوپر ادمین نمی‌تواند حذف شود" });
    }

    if (target.role === "ADMIN" && req.user?.role !== "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "ادمین نمی‌تواند حذف شود" });
    }

    await target.deleteOne();
    return res.status(200).json({ message: "کاربر حذف شد" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const creditUserWallet = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body || {};

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount === 0) {
      return res.status(400).json({ message: "مقدار اضافه شده نامعتبر است" });
    }

    const user = await User.findById(id).select(
      "wallet walletHistory username role",
    );
    if (!user) {
      return res.status(404).json({ message: "کاربری با این شناسه پیدا نشد" });
    }

    const currentBalance = Number(user.wallet?.balance || 0);
    const nextBalance = currentBalance + numericAmount;
    if (nextBalance < 0) {
      return res.status(400).json({ message: "موجودی کاربر نمی‌تواند منفی شود" });
    }

    user.wallet = {
      ...(user.wallet?.toObject?.() || user.wallet || {}),
      balance: nextBalance,
    };
    const nextWalletHistory = [
      {
        amount: numericAmount,
        createdAt: new Date(),
      },
      ...(user.walletHistory?.toObject?.() || user.walletHistory || []),
    ].slice(0, 50);
    user.walletHistory = nextWalletHistory;
    await user.save();

    return res.status(200).json({
      message: "موجودی کیف پول کاربر با موفقیت بروزرسانی شد",
      walletBalance: user.wallet.balance,
      user: {
        id: user._id,
        wallet: user.wallet,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای داخلی سرور" });
  }
};

export const updateUserScore = async (req, res) => {
  try {
    const { id } = req.params;
    const { game, amount } = req.body || {};

    const normalizedGame = typeof game === "string" ? game.trim() : "";
    if (!scoreFields.includes(normalizedGame)) {
      return res.status(400).json({ message: "بازی نامعتبر است" });
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount === 0) {
      return res.status(400).json({ message: "مقدار امتیاز نامعتبر است" });
    }

    const user = await User.findById(id).select("scores scoreHistory role");
    if (!user) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }

    const currentScores = user.scores?.toObject?.() || user.scores || {};
    const currentValue = Number(currentScores?.[normalizedGame] || 0);
    const nextValue = Math.max(0, currentValue + numericAmount);

    user.scores = {
      ...currentScores,
      [normalizedGame]: nextValue,
    };
    user.scores.total = sumScores(user.scores);
    const nextHistory = [
      {
        game: normalizedGame,
        amount: numericAmount,
        createdAt: new Date(),
      },
      ...(user.scoreHistory?.toObject?.() || user.scoreHistory || []),
    ].slice(0, 50);
    user.scoreHistory = nextHistory;

    await user.save();

    return res.status(200).json({
      message: "امتیاز با موفقیت بروزرسانی شد",
      scores: user.scores,
      user: {
        id: user._id,
        scores: user.scores,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body || {};

    if (req.user?.id === id) {
      return res
        .status(400)
        .json({ message: "نمی‌توانید نقش خودتان را تغییر دهید" });
    }

    const normalizedRole = typeof role === "string" ? role.trim() : "";
    if (!["USER", "ADMIN"].includes(normalizedRole)) {
      return res
        .status(400)
        .json({ message: "نقش ارسالی معتبر نیست" });
    }

    const target = await User.findById(id);
    if (!target) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }
    if (target.role === "SUPER_ADMIN") {
      return res
        .status(403)
        .json({ message: "نقش سوپر ادمین قابل تغییر نیست" });
    }

    if (target.role === normalizedRole) {
      return res.status(200).json({
        message: "نقش کاربر بدون تغییر باقی ماند",
        user: { id: target._id, role: target.role },
      });
    }

    target.role = normalizedRole;
    await target.save();

    return res.status(200).json({
      message:
        normalizedRole === "ADMIN"
          ? "کاربر به ادمین ارتقا یافت"
          : "کاربر به نقش عادی تغییر یافت",
      user: { id: target._id, role: target.role },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};
