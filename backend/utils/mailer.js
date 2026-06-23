const nodemailer = require("nodemailer");

// Reusable transporter. If SMTP credentials are not configured, email
// sending is silently skipped so the app keeps working in development.
const isMailConfigured = () => process.env.SMTP_USER && process.env.SMTP_PASS;

const getTransporter = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

// Sends the contact form message to the store's support inbox.

const sendContactMail = async ({ name, email, message }) => {
  if (!isMailConfigured()) {
    console.log("SMTP not configured - skipping contact mail send");
    return;
  }
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"IronFuel Nutrition" <${process.env.SMTP_USER}>`,
    to: process.env.SMTP_USER,
    replyTo: email,
    subject: `New contact form message from ${name}`,
    html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Message:</strong></p><p>${message}</p>`,
  });
};

// Notifies a user that their product request was accepted or rejected.
const sendRequestStatusMail = async (request) => {
  if (!isMailConfigured() || !request.user || !request.user.email) {
    return;
  }
  const transporter = getTransporter();
  const isAccepted = request.status === "accepted";

  await transporter.sendMail({
    from: `"IronFuel Nutrition" <${process.env.SMTP_USER}>`,
    to: request.user.email,
    subject: `Your IronFuel request has been ${request.status}`,
    html: `
      <p>Hi ${request.user.name},</p>
      <p>Your product request (Total: Rs. ${request.totalAmount}) has been
      <strong style="color:${isAccepted ? "#16a34a" : "#741A2F"}">${request.status}</strong>.</p>
      ${request.adminComment ? `<p><strong>Admin note:</strong> ${request.adminComment}</p>` : ""}
      <p>Thank you for shopping with IronFuel Nutrition.</p>
    `,
  });
};

module.exports = { sendContactMail, sendRequestStatusMail };
