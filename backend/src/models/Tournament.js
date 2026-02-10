import mongoose from "mongoose";

const tournamentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 160,
    },
    game: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    format: {
      type: String,
      trim: true,
      maxlength: 80,
    },
    entryFee: {
      type: Number,
      required: true,
      min: 0,
    },
    entryType: {
      type: String,
      enum: ["PAID", "FREE"],
      default: "PAID",
    },
    prize: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    prizeType: {
      type: String,
      enum: ["CASH", "SCORE"],
      default: "CASH",
    },
    winnersCount: {
      type: Number,
      default: 1,
      min: 1,
      max: 3,
    },
    prizes: [
      {
        place: {
          type: Number,
          required: true,
          min: 1,
          max: 3,
        },
        amount: {
          type: Number,
          required: true,
          min: 1,
        },
      },
    ],
    startAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["OPEN", "CLOSED", "DRAFT", "ARCHIVED"],
      default: "OPEN",
    },
    slots: {
      type: Number,
      required: true,
      min: 2,
    },
    level: {
      type: String,
      trim: true,
      maxlength: 40,
    },
    organizer: {
      type: String,
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Tournament", tournamentSchema);
