import mongoose from "mongoose";

const pendingRegisterSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },

    // پسورد رو از همون اول هش شده نگه می‌داریم
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    // OTP هش‌شده
    otpHash: {
      type: String,
      required: true,
      select: false,
    },

    // TTL: بعد از این زمان رکورد حذف میشه
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },

    // امنیت
    attemptsLeft: {
      type: Number,
      default: 5,
    },
    lastSentAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }

  
);

// TTL index: بعد از expiresAt پاک میشه
pendingRegisterSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("PendingRegister", pendingRegisterSchema);
