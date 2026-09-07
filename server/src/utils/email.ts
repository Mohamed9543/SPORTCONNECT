import nodemailer, { Transporter } from 'nodemailer';
import { env, isSmtpConfigured } from '../config/env';
import { logger } from './logger';

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: { user: env.smtp.user, pass: env.smtp.password },
    });
  }
  return transporter;
}

interface SendMailInput {
  to: string;
  subject: string;
  html: string;
}

/**
 * Sends transactional email via SMTP when configured. Without SMTP credentials
 * (e.g. local dev), logs the content instead so verification/reset flows stay
 * fully testable without requiring real email infrastructure.
 */
export async function sendMail({ to, subject, html }: SendMailInput): Promise<void> {
  if (!isSmtpConfigured) {
    logger.info(`[email:dev-fallback] To: ${to} | Subject: ${subject}\n${html}`);
    return;
  }

  try {
    await getTransporter().sendMail({ from: env.smtp.from, to, subject, html });
  } catch (err) {
    logger.error('Failed to send email', err);
  }
}

export function verificationEmailHtml(link: string): string {
  return `<p>Welcome to SportConnect! Please verify your email by clicking the link below:</p><p><a href="${link}">${link}</a></p><p>This link expires in 24 hours.</p>`;
}

export function resetPasswordEmailHtml(link: string): string {
  return `<p>You requested a password reset for your SportConnect account.</p><p><a href="${link}">${link}</a></p><p>This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>`;
}
