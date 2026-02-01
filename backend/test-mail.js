import "dotenv/config";
import { sendOtpEmail } from "./src/utils/mailer.js"; // اگر مسیرت src هست

console.log("KEY:", process.env.RESEND_API_KEY?.slice(0, 6) || "undefined");
console.log("FROM:", process.env.MAIL_FROM || "undefined");

sendOtpEmail({ to: "YOUR_EMAIL@gmail.com", otp: "123456" })
  .then((r) => console.log("Sent OK:", r))
  .catch((e) => console.error("Send failed:", e));
