import nodemailer, { TransportOptions } from "nodemailer";
import dotenv from "dotenv";
import { MailConfig } from "../interfaces/mail.config.js";
dotenv.config();

export function createTransporter(useGmail = false) {
  let config: MailConfig;

  if (useGmail) {
    config = {
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER!,
        pass: process.env.GMAIL_PASS!,
      },
    };
  } else {
    config = {
      host: process.env.MAIL_HOST || "localhost",
      port: Number(process.env.MAIL_PORT) || 1025,
      secure: false,
    };
  }

  const transporter = nodemailer.createTransport(config as TransportOptions);
  return transporter;
}

const transporter = createTransporter(process.env.USE_GMAIL === "true");

export const sendMail = async (messageOptions: any) => {
  try {
    await transporter.verify();
    const info = await transporter.sendMail(messageOptions);
    console.log("Message sent: %s", info.messageId);
  } catch (error) {
    console.error("Error sending mail:", error);
  }
};