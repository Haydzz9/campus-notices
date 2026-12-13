const nodemailer = require("nodemailer");

// MAIL_MODE=smtp sends real email. Anything else just prints the message, which is what you want while developing.
const transport = process.env.MAIL_MODE === "smtp" ? nodemailer.createTransport(process.env.SMTP_URL) : null;

exports.sendMail = async ({ to, subject, text }) => {
  if (!transport) {
    console.log(`\n--- email to ${to}: ${subject}\n${text}\n`);
    return;
  }
  await transport.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
};
