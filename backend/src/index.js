import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { sendOtpEmail } from "./utils/mailer.js";

import authRoutes from "./routes/auth.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import tournamentRoutes from "./routes/tournament.routes.js";
import rechargeRoutes from "./routes/recharge.routes.js";
import scoreboardRoutes from "./routes/scoreboard.routes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", "uploads")),
);

app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/tournaments", tournamentRoutes);
app.use("/api/recharge-codes", rechargeRoutes);
app.use("/api/scores", scoreboardRoutes);

// تست ارسال ایمیل

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
    app.listen(5000, () => console.log("Server running on port 5000"));
  })
  .catch((err) => console.log(err));

// sendOtpEmail({ to: "shahin.chehreh@gmail.com", otp: "123456" })
//   .then(() => console.log("OTP mail sent"))
//   .catch(console.error);

