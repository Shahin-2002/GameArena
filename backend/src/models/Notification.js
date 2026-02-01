import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["TICKET", "TOURNAMENT_REGISTRATION"],
      required: true,
    },
    status: {
      type: String,
      enum: ["OPEN", "DONE"],
      default: "OPEN",
      index: true,
    },
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
    },
    registration: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TournamentRegistration",
    },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);

notificationSchema.index({ type: 1, ticket: 1 });
notificationSchema.index({ type: 1, registration: 1 });

export default mongoose.model("Notification", notificationSchema);
