import bcrypt from "bcrypt";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import User from "../models/User.js";
import PendingRegister from "../models/PendingRegister.js";
import PasswordReset from "../models/PasswordReset.js";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

import { registerValidator } from "../validators/auth.register.js";
import { updateProfileValidator } from "../validators/user.update.js";
import {
  sendOtpEmail,
  sendPasswordResetOtpEmail,
  sendWelcomeEmail,
} from "../utils/mailer.js";

import jwtDecode from "jsonwebtoken"; // اگر jwt رو داری همونه

const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const RESET_VERIFIED_TTL_MS = 10 * 60 * 1000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const avatarsDir = path.join(__dirname, "..", "..", "uploads", "avatars");

const generateOtp = () => crypto.randomInt(100000, 1000000).toString();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const getLocalAvatarPath = (avatarUrl) => {
  if (!avatarUrl) return null;
  const marker = "/uploads/avatars/";
  const index = avatarUrl.indexOf(marker);
  if (index === -1) return null;
  const filename = avatarUrl.slice(index + marker.length);
  if (!filename || filename.includes("..") || filename.includes("/")) {
    return null;
  }
  return path.join(avatarsDir, filename);
};

const buildUniqueUsername = async (email, name) => {
  const emailBase = email?.split("@")[0] || "";
  const nameBase = (name || "").replace(/\s+/g, "");
  let base = (emailBase || nameBase || "user").replace(/[^a-zA-Z0-9_]/g, "");

  if (base.length < 3) {
    base = `${base}user`;
  }

  base = base.slice(0, 20);
  let candidate = base;
  let suffix = 0;

  while (await User.exists({ username: candidate })) {
    suffix += 1;
    const suffixText = `_${suffix}`;
    const trimmedBase = base.slice(0, Math.max(0, 20 - suffixText.length));
    candidate = `${trimmedBase}${suffixText}`;
  }

  return candidate;
};

export const register = async (req, res) => {
  try {
    const validationResponse = registerValidator(req.body);

    if (validationResponse !== true) {
      return res.status(400).json({
        message: "ورودی نامعتبر است",
        errors: validationResponse,
      });
    }

    const { username, email, password, confirmPassword } = req.body;

    if (!username || !email || !password || !confirmPassword) {
      return res.status(400).json({
        message: "فیلدها نمی‌توانند خالی باشند",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "رمز عبور و تکرار آن یکسان نیستند",
      });
    }

    const userExists = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (userExists) {
      return res.status(409).json({
        message: "کاربری با این ایمیل یا نام کاربری وجود دارد",
      });
    }

    const now = new Date();
    const existingPending = await PendingRegister.findOne({ email });

    if (
      existingPending?.lastSentAt &&
      now - existingPending.lastSentAt < OTP_RESEND_COOLDOWN_MS
    ) {
      const waitMs =
        OTP_RESEND_COOLDOWN_MS - (now - existingPending.lastSentAt);
      return res.status(429).json({
        message: "لطفاً چند لحظه دیگر دوباره امتحان کنید",
        retryAfterSeconds: Math.ceil(waitMs / 1000),
      });
    }

    const otp = generateOtp();
    const passwordHash = await bcrypt.hash(password, 10);
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    if (existingPending) {
      existingPending.username = username;
      existingPending.passwordHash = passwordHash;
      existingPending.otpHash = otpHash;
      existingPending.expiresAt = expiresAt;
      existingPending.attemptsLeft = 5;
      existingPending.lastSentAt = now;
      await existingPending.save();
    } else {
      await PendingRegister.create({
        username,
        email,
        passwordHash,
        otpHash,
        expiresAt,
        attemptsLeft: 5,
        lastSentAt: now,
      });
    }

    await sendOtpEmail({ to: email, otp });

    return res.status(200).json({
      message: "کد تأیید به ایمیل شما ارسال شد",
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "ایمیل و کد الزامی است" });
    }

    const pending = await PendingRegister.findOne({ email }).select(
      "+otpHash +passwordHash",
    );

    if (!pending) {
      return res.status(404).json({ message: "درخواستی پیدا نشد" });
    }

    if (pending.expiresAt < new Date()) {
      await pending.deleteOne();
      return res.status(400).json({ message: "کد منقضی شده است" });
    }

    if (pending.attemptsLeft <= 0) {
      return res.status(429).json({ message: "تعداد تلاش‌ها به پایان رسید" });
    }

    const isMatch = await bcrypt.compare(otp, pending.otpHash);
    if (!isMatch) {
      pending.attemptsLeft -= 1;
      await pending.save();
      return res.status(400).json({ message: "کد نادرست است" });
    }

    const userExists = await User.findOne({
      $or: [{ email: pending.email }, { username: pending.username }],
    });

    if (userExists) {
      await pending.deleteOne();
      return res.status(409).json({ message: "کاربری از قبل وجود دارد" });
    }

    const countOfUsers = await User.countDocuments();

    const user = await User.create({
      username: pending.username,
      email: pending.email,
      password: pending.passwordHash,
      role: countOfUsers === 0 ? "SUPER_ADMIN" : "USER",
      emailVerified: true,
    });

    await sendWelcomeEmail({ to: user.email, registeredAt: user.createdAt });

    await pending.deleteOne();

    return res.status(201).json({
      message: "ثبت‌نام با موفقیت تکمیل شد",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const login = async (req, res) => {
  try {
    const { identifier, password, rememberMe } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        message: "فیلدها نمی‌توانند خالی باشند",
      });
    }

    const maxAge = rememberMe
      ? 30 * 24 * 60 * 60 * 1000 // 30 روز
      : 24 * 60 * 60 * 1000; // 1 روز

    // اگر password در مدل select:false شده باشد، باید اینجا +password بگیریم
    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    }).select("+password");

    if (!user) {
      return res.status(401).json({ message: "اعتبارسنجی ناموفق بود" });
    }

    if (user.isBanned) {
      return res
        .status(403)
        .json({ message: "حساب کاربر بن شده است" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "رمز عبور اشتباه است" });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: rememberMe ? "30d" : "1d" },
    );

    // تنظیمات cookie بر اساس محیط
    const isProd = process.env.NODE_ENV === "production";

    const cookieOptions = {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      path: "/",
      maxAge,
    };

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      message: "ورود با موفقیت انجام شد",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        walletBalance: user.wallet.balance,
        walletHistory: user.walletHistory,
        scores: user.scores,
        scoreHistory: user.scoreHistory,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { idToken, rememberMe } = req.body;
    const decoded = jwt.decode(idToken);
    console.log("BACKEND GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);
    console.log("TOKEN aud:", decoded?.aud);
    console.log("TOKEN iss:", decoded?.iss);

    if (!idToken) {
      return res.status(400).json({ message: "توکن ???? الزامی است" });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({ message: "گوگل کلاینت آی‌دی تنظیم نشده است" });
    }

    let ticket;
    try {
      ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
    } catch (err) {
       console.error("verifyIdToken error:", err?.message || err);
      return res.status(401).json({ message: "توکن گوگل نامعتبر است" });
    }

    const payload = ticket.getPayload();
    const googleId = payload?.sub;
    const email = payload?.email;
    const emailVerified = payload?.email_verified;
    const name = payload?.name;
    const picture = payload?.picture;

    if (!email || !googleId) {
      return res.status(400).json({ message: "توکن گوگل داده‌های ناقص دارد" });
    }

    if (emailVerified === false) {
      return res.status(401).json({ message: "ایمیل گوگل تأیید نشده است" });
    }

    let user = await User.findOne({ email });

    if (user?.googleId && user.googleId !== googleId) {
      return res.status(409).json({ message: "ایمیل گوگل با اکانت موجود مطابقت ندارد" });
    }

    if (!user) {
      const username = await buildUniqueUsername(email, name);
      const randomPassword = crypto.randomBytes(32).toString("hex");
      const passwordHash = await bcrypt.hash(randomPassword, 10);
      const countOfUsers = await User.countDocuments();

      user = await User.create({
        username,
        email,
        password: passwordHash,
        role: countOfUsers === 0 ? "SUPER_ADMIN" : "USER",
        emailVerified: true,
        googleId,
        avatarUrl: picture,
      });

      await sendWelcomeEmail({ to: user.email, registeredAt: user.createdAt });
    } else {
      if (user.isBanned) {
        return res.status(403).json({ message: "حساب کاربر بن شده است" });
      }

      let dirty = false;

      if (!user.googleId) {
        user.googleId = googleId;
        dirty = true;
      }

      if (!user.emailVerified) {
        user.emailVerified = true;
        dirty = true;
      }

      if (!user.avatarUrl && picture) {
        user.avatarUrl = picture;
        dirty = true;
      }

      if (dirty) {
        await user.save();
      }
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: rememberMe ? "30d" : "1d" },
    );

    const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const isProd = process.env.NODE_ENV === "production";

    res.cookie("token", token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      path: "/",
      maxAge,
    });

    return res.status(200).json({
      message: "ورود با موفقیت انجام شد",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        scores: user.scores,
        walletBalance: user.wallet.balance,
        walletHistory: user.walletHistory,
        scoreHistory: user.scoreHistory,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const profile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "-password -__v -createdAt -_id",
    );

    if (!user) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }

    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const normalizedBody = { ...req.body };

    if (typeof normalizedBody.gameAccounts === "string") {
      try {
        normalizedBody.gameAccounts = JSON.parse(normalizedBody.gameAccounts);
      } catch (err) {
        return res.status(400).json({ message: "فرمت اکانت‌های بازی نامعتبر است" });
      }
    }

    if (typeof normalizedBody.removeAvatar === "string") {
      normalizedBody.removeAvatar = normalizedBody.removeAvatar === "true";
    }

    const validationResponse = updateProfileValidator(normalizedBody);

    if (validationResponse !== true) {
      return res.status(400).json({
        message: "ورودی نامعتبر است",
        errors: validationResponse,
      });
    }

    const removeAvatar =
      normalizedBody.removeAvatar === true ||
      normalizedBody.removeAvatar === "true";

    const { username, displayName, phoneNumber, gameAccounts } = normalizedBody;

    const updates = {};
    if (username !== undefined) {
      updates.username = username;
    }
    if (displayName !== undefined) {
      updates.displayName = displayName;
    }
    if (phoneNumber !== undefined) {
      updates.phoneNumber = phoneNumber;
    }
    if (gameAccounts !== undefined) {
      updates.gameAccounts = gameAccounts;
    }

    const hasNewAvatar = Boolean(req.file);
    const shouldRemoveAvatar = removeAvatar && !hasNewAvatar;

    if (req.file) {
      const baseUrl = `${req.protocol}://${req.get("host")}`;
      updates.avatarUrl = `${baseUrl}/uploads/avatars/${req.file.filename}`;
    }
    if (shouldRemoveAvatar) {
      updates.avatarUrl = null;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "چیزی برای بروزرسانی ارسال نشده است" });
    }

    if (updates.username) {
      const existingUser = await User.findOne({
        username: updates.username,
        _id: { $ne: req.user.id },
      });

      if (existingUser) {
        return res.status(409).json({ message: "این نام کاربری قبلا استفاده شده است" });
      }
    }

    const existingUser = await User.findById(req.user.id).select("avatarUrl");
    if (!existingUser) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }

    if (hasNewAvatar || shouldRemoveAvatar) {
      const localPath = getLocalAvatarPath(existingUser.avatarUrl);
      if (localPath && fs.existsSync(localPath)) {
        fs.unlink(localPath, () => {});
      }
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password -__v -createdAt -_id");

    if (!user) {
      return res.status(404).json({ message: "کاربر پیدا نشد" });
    }

    return res.status(200).json({
      message: "پروفایل با موفقیت بروزرسانی شد",
      user,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const logout = async (req, res) => {
  try {
    const isProd = process.env.NODE_ENV === "production";

    res.clearCookie("token", {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({
      message: "خروج با موفقیت انجام شد",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const countUsers = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    return res.status(200).json({ totalUsers });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail) {
      return res.status(400).json({ message: "ایمیل را وارد کنید" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: "کاربری با این ایمیل یافت نشد" });
    }

    const now = new Date();
    const existingReset = await PasswordReset.findOne({ email: normalizedEmail });

    if (
      existingReset?.lastSentAt &&
      now - existingReset.lastSentAt < OTP_RESEND_COOLDOWN_MS
    ) {
      const waitMs =
        OTP_RESEND_COOLDOWN_MS - (now - existingReset.lastSentAt);
      return res.status(429).json({
        message: "لطفاً چند دقیقه دیگر دوباره تلاش کنید",
        retryAfterSeconds: Math.ceil(waitMs / 1000),
      });
    }

    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    if (existingReset) {
      existingReset.otpHash = otpHash;
      existingReset.expiresAt = expiresAt;
      existingReset.attemptsLeft = 5;
      existingReset.lastSentAt = now;
      existingReset.verifiedAt = null;
      existingReset.verifiedExpiresAt = null;
      await existingReset.save();
    } else {
      await PasswordReset.create({
        email: normalizedEmail,
        otpHash,
        expiresAt,
        attemptsLeft: 5,
        lastSentAt: now,
      });
    }

    await sendPasswordResetOtpEmail({ to: normalizedEmail, otp });

    return res.status(200).json({
      message: "ایمیل بازیابی رمز عبور ارسال شد",
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const verifyPasswordResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !otp) {
      return res
        .status(400)
        .json({ message: "ایمیل و کد احراز هویت را وارد کنید" });
    }

    const resetRequest = await PasswordReset.findOne({
      email: normalizedEmail,
    }).select("+otpHash");

    if (!resetRequest) {
      return res.status(404).json({ message: "کاربری با این ایمیل یافت نشد" });
    }

    if (resetRequest.expiresAt < new Date()) {
      await resetRequest.deleteOne();
      return res.status(400).json({ message: "کد احراز هویت منقضی شده است" });
    }

    if (resetRequest.attemptsLeft <= 0) {
      return res
        .status(429)
        .json({ message: "تعداد مجاز تلاش‌ها به اتمام رسیده است" });
    }

    const isMatch = await bcrypt.compare(otp, resetRequest.otpHash);
    if (!isMatch) {
      resetRequest.attemptsLeft -= 1;
      await resetRequest.save();
      return res.status(400).json({ message: "کد احراز هویت نادرست است" });
    }

    resetRequest.verifiedAt = new Date();
    resetRequest.verifiedExpiresAt = new Date(
      Date.now() + RESET_VERIFIED_TTL_MS
    );
    resetRequest.expiresAt = resetRequest.verifiedExpiresAt;
    await resetRequest.save();

    return res.status(200).json({
      message: "کد احراز هویت با موفقیت تأیید شد",
      verifiedExpiresInSeconds: Math.floor(RESET_VERIFIED_TTL_MS / 1000),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, password, confirmPassword } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !password || !confirmPassword) {
      return res
        .status(400)
        .json({ message: "ایمیل و رمز عبور را وارد کنید" });
    }

    if (password !== confirmPassword) {
      return res
        .status(400)
        .json({ message: "رمز عبور و تکرار آن یکسان نیستند  " });
    }

    const resetRequest = await PasswordReset.findOne({
      email: normalizedEmail,
    });
    if (!resetRequest) {
      return res.status(404).json({ message: "کاربری با این ایمیل یافت نشد" });
    }

    if (
      !resetRequest.verifiedAt ||
      !resetRequest.verifiedExpiresAt ||
      resetRequest.verifiedExpiresAt < new Date()
    ) {
      return res.status(400).json({ message: "کد احراز هویت منقضی شده است" });
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    );
    if (!user) {
      await resetRequest.deleteOne();
      return res.status(404).json({ message: "کاربری با این ایمیل یافت نشد" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    user.password = passwordHash;
    await user.save();

    await resetRequest.deleteOne();

    return res.status(200).json({ message: "رمز عبور با موفقیت بازیابی شد" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "خطای سرور" });
  }
};



