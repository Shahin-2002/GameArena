import crypto from "crypto";
import mongoose from "mongoose";

const rechargeCodeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    maxUses: {
      type: Number,
      required: true,
      min: 1,
    },
    usedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    usageHistory: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        amount: {
          type: Number,
          required: true,
        },
        usedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

const generateRechargeCode = () =>
  `RC${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

rechargeCodeSchema.pre("validate", async function ensureCode() {
  if (this.code) return;

  let candidate = generateRechargeCode();
  let exists = await this.constructor.exists({ code: candidate });
  while (exists) {
    candidate = generateRechargeCode();
    exists = await this.constructor.exists({ code: candidate });
  }

  this.code = candidate;
});

export default mongoose.model("RechargeCode", rechargeCodeSchema);
