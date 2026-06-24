const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendInviteEmail = async ({ to, taskTitle, inviteLink, inviterName }) => {
  await transporter.sendMail({
    from: `"TaskFlow" <${process.env.EMAIL_USER}>`,
    to,
    subject: `${inviterName} invited you to collaborate on "${taskTitle}"`,
    html: `
      <h2>You've been invited to TaskFlow!</h2>
      <p>${inviterName} invited you to collaborate on the task: <strong>${taskTitle}</strong></p>
      <a href="${inviteLink}">Click here to accept the invite</a>
    `,
  });
};

module.exports = { sendInviteEmail };
