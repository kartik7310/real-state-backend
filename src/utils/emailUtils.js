import nodemailer from 'nodemailer';
import logger from '../config/logger.js';

const transport = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: 2525,
  auth: {
    user: "df03e7a10c7f27",
    pass: "a4067c24ea4081"
  }
});

export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const info = await transport.sendMail({
      from: `"Real Estate App" <${process.env.EMAIL_USER || 'noreply@example.com'}>`,
      to,
      subject,
      text,
      html,
    });
    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error(`Error sending email: ${error.message}`);
    // Don't throw error to avoid breaking the registration flow, but log it
    // throw error; 
  }
};

export const notifyAdminNewUser = async (user) => {
  const subject = `New ${user.role} Registration: ${user.name}`;
  const text = `A new ${user.role} has registered and is pending approval.\n\nName: ${user.name}\nEmail: ${user.email}\n\nPlease login to the admin dashboard to approve or reject this user.`;
  const html = `
    <h1>New User Registration</h1>
    <p>A new <strong>${user.role}</strong> has registered and is pending approval.</p>
    <ul>
      <li><strong>Name:</strong> ${user.name}</li>
      <li><strong>Email:</strong> ${user.email}</li>
    </ul>
    <p>Please login to the admin dashboard to approve or reject this user.</p>
  `;

  return sendEmail({ to: process.env.ADMIN_EMAIL || 'admin@example.com', subject, text, html });
};

export const notifyUserApproval = async (user) => {
  const subject = `Account Approved: Welcome to Real Estate App`;
  const text = `Hi ${user.name},\n\nYour account as a ${user.role} has been approved by our admin. You can now login and start using the platform.\n\nBest regards,\nReal Estate Team`;
  const html = `
    <h1>Account Approved</h1>
    <p>Hi ${user.name},</p>
    <p>Your account as a <strong>${user.role}</strong> has been approved by our admin. You can now login and start using the platform.</p>
    <p>Best regards,<br>Real Estate Team</p>
  `;

  return sendEmail({ to: user.email, subject, text, html });
};

export const notifyUserRejection = async (email, name) => {
  const subject = `Account Application Update`;
  const text = `Hi ${name},\n\nThank you for your interest. Unfortunately, your account application has been rejected at this time.\n\nBest regards,\nReal Estate Team`;
  const html = `
    <h1>Account Application Update</h1>
    <p>Hi ${name},</p>
    <p>Thank you for your interest. Unfortunately, your account application has been rejected at this time.</p>
    <p>Best regards,<br>Real Estate Team</p>
  `;

  return sendEmail({ to: email, subject, text, html });
};
