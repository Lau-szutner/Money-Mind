import nodemailer from 'nodemailer';

// TODO: Implementar envio por email
export const sendPasswordResetEmail = async ({ to, resetUrl }) => {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASSWORD,
    MAIL_FROM,
  } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('La configuración SMTP no está completa');
    }

    console.log(
      `[desarrollo] Enlace de restablecimiento para ${to}: ${resetUrl}`,
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: MAIL_FROM || 'Money Mind <no-reply@money-mind.local>',
    to,
    subject: 'Restablecé tu contraseña de Money Mind',
    text: `Solicitaste restablecer tu contraseña.\n\nAbrí este enlace: ${resetUrl}\n\nEl enlace vence en 30 minutos.`,
    html: `
      <p>Solicitaste restablecer tu contraseña.</p>
      <p><a href="${resetUrl}">Restablecer contraseña</a></p>
      <p>El enlace vence en 30 minutos.</p>
    `,
  });
};
