import RechargeCode from "../models/RechargeCode.js";
import User from "../models/User.js";

const normalizeCode = (value) =>
  typeof value === "string" ? value.trim().toUpperCase() : "";

const buildExpiresAt = (expiresInDays) => {
  if (!Number.isFinite(expiresInDays) || expiresInDays <= 0) return null;
  const now = new Date();
  return new Date(now.getTime() + expiresInDays * 24 * 60 * 60 * 1000);
};

export const createRechargeCode = async (req, res) => {
  try {
    const { code, amount, maxUses, expiresInDays } = req.body || {};

    const normalizedCode = normalizeCode(code);
    const numericAmount = Number(amount);
    const numericMaxUses = Number(maxUses);
    const numericExpiresInDays = Number(expiresInDays);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res
        .status(400)
        .json({ message: "مبلغ کد شارژ نامعتبر است" });
    }

    if (!Number.isFinite(numericMaxUses) || numericMaxUses < 1) {
      return res
        .status(400)
        .json({ message: "تعداد دفعات استفاده نامعتبر است" });
    }

    const payload = {
      amount: numericAmount,
      maxUses: numericMaxUses,
      createdBy: req.user.id,
      expiresAt: buildExpiresAt(numericExpiresInDays),
    };

    if (normalizedCode) {
      payload.code = normalizedCode;
    }

    const rechargeCode = await RechargeCode.create(payload);

    return res.status(201).json({
      message: "کد شارژ ساخته شد",
      code: rechargeCode.code,
      amount: rechargeCode.amount,
      maxUses: rechargeCode.maxUses,
      expiresAt: rechargeCode.expiresAt,
    });
  } catch (err) {
    console.error(err);
    if (err?.code === 11000) {
      return res
        .status(409)
        .json({ message: "این کد شارژ قبلا ثبت شده است" });
    }
    if (err?.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: "اطلاعات کد شارژ معتبر نیست" });
    }
    return res.status(500).json({ message: "خطای داخلی سرور" });
  }
};

export const redeemRechargeCode = async (req, res) => {
  try {
    const { code } = req.body || {};
    const normalizedCode = normalizeCode(code);
    if (!normalizedCode) {
      return res.status(400).json({ message: "کد شارژ را وارد کنید" });
    }

    const now = new Date();
    const codeDoc = await RechargeCode.findOne({
      code: normalizedCode,
      isActive: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
      $expr: { $lt: ["$usedCount", "$maxUses"] },
      usageHistory: { $not: { $elemMatch: { user: req.user.id } } },
    });

    if (!codeDoc) {
      return res.status(404).json({
        message: "کد شارژ معتبر نیست یا قبلا استفاده شده است",
      });
    }

    const user = await User.findById(req.user.id).select(
      "wallet walletHistory username displayName scores",
    );
    if (!user) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }

    const currentBalance = Number(user.wallet?.balance || 0);
    const nextBalance = currentBalance + Number(codeDoc.amount || 0);

    codeDoc.usedCount = Number(codeDoc.usedCount || 0) + 1;
    codeDoc.usageHistory.push({
      user: req.user.id,
      amount: codeDoc.amount,
      usedAt: now,
    });
    await codeDoc.save();

    user.wallet = {
      ...(user.wallet?.toObject?.() || user.wallet || {}),
      balance: nextBalance,
    };
    const nextWalletHistory = [
      {
        amount: codeDoc.amount,
        reason: "شارژ با کد",
        reference: codeDoc.code,
        source: "RECHARGE_CODE",
        createdAt: now,
      },
      ...(user.walletHistory?.toObject?.() || user.walletHistory || []),
    ].slice(0, 50);
    user.walletHistory = nextWalletHistory;
    await user.save();

    return res.status(200).json({
      message: "کیف پول با موفقیت شارژ شد",
      walletBalance: user.wallet.balance,
      user: {
        id: user._id,
        username: user.username,
        displayName: user.displayName,
        scores: user.scores,
        wallet: user.wallet,
        walletHistory: user.walletHistory,
      },
      recharge: {
        code: codeDoc.code,
        amount: codeDoc.amount,
        usedCount: codeDoc.usedCount,
        maxUses: codeDoc.maxUses,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای داخلی سرور" });
  }
};

export const listRechargeCodes = async (req, res) => {
  try {
    const codes = await RechargeCode.find({})
      .sort({ createdAt: -1 })
      .select(
        "code amount maxUses usedCount expiresAt isActive createdAt createdBy",
      )
      .populate("createdBy", "username displayName");

    return res.status(200).json({
      codes: codes.map((item) => ({
        id: item._id,
        code: item.code,
        amount: item.amount,
        maxUses: item.maxUses,
        usedCount: item.usedCount,
        expiresAt: item.expiresAt,
        isActive: item.isActive,
        createdAt: item.createdAt,
        createdBy: item.createdBy
          ? {
              id: item.createdBy._id,
              username: item.createdBy.username,
              displayName: item.createdBy.displayName,
            }
          : null,
      })),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای داخلی سرور" });
  }
};

export const deleteRechargeCode = async (req, res) => {
  try {
    const { id } = req.params;
    const codeDoc = await RechargeCode.findById(id);
    if (!codeDoc) {
      return res.status(404).json({ message: "کد شارژ پیدا نشد" });
    }

    await codeDoc.deleteOne();
    return res.status(200).json({ message: "کد شارژ حذف شد" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای داخلی سرور" });
  }
};
