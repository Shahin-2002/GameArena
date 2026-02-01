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
    prize: {
      type: String,
      trim: true,
      maxlength: 120,
    },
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
