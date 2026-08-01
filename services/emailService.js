const nodemailer = require('nodemailer');

// Optional transporter if SMTP env vars are defined
const createTransporter = () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  return null;
};

const sendTicketEmail = async ({ toEmail, visitorName, ticketCode, eventName, eventDate, eventTime, eventLocation, qrCodeUrl }) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; }
        .ticket-container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; }
        .header { background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%); color: #ffffff; padding: 30px 24px; text-align: center; }
        .header h1 { margin: 0 0 8px 0; font-size: 22px; font-weight: 700; letter-spacing: 0.5px; }
        .header p { margin: 0; opacity: 0.85; font-size: 14px; }
        .body { padding: 30px 24px; text-align: center; }
        .ticket-code { display: inline-block; background: #eef2ff; color: #4338ca; font-size: 20px; font-weight: 800; padding: 10px 20px; border-radius: 8px; letter-spacing: 2px; margin: 15px 0; border: 1px dashed #6366f1; }
        .qr-box { margin: 20px auto; width: 180px; height: 180px; padding: 10px; background: #fff; border-radius: 12px; border: 2px solid #e2e8f0; display: flex; align-items: center; justify-content: center; }
        .qr-box img { width: 100%; height: 100%; border-radius: 6px; }
        .event-info { text-align: left; background: #f8fafc; border-radius: 12px; padding: 20px; margin-top: 20px; border: 1px solid #e2e8f0; }
        .info-row { margin-bottom: 12px; font-size: 14px; color: #334155; }
        .info-row strong { color: #0f172a; display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 2px; }
        .footer { background: #f1f5f9; padding: 15px 24px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="ticket-container">
        <div class="header">
          <h1>E-Tiket Event Resmi</h1>
          <p>Tunjukkan tiket ini saat melakukan registrasi ulang di lokasi event</p>
        </div>
        <div class="body">
          <p style="font-size: 16px; color: #1e293b; margin: 0;">Halo, <strong>${visitorName}</strong>!</p>
          <p style="font-size: 14px; color: #64748b; margin-top: 4px;">Pendaftaran Anda untuk event <strong>${eventName}</strong> telah berhasil.</p>
          
          <div class="ticket-code">${ticketCode}</div>
          
          <div class="qr-box">
            <img src="${qrCodeUrl}" alt="QR Code Tiket" />
          </div>

          <div class="event-info">
            <div class="info-row">
              <strong>Nama Event</strong>
              ${eventName}
            </div>
            <div class="info-row">
              <strong>Tanggal & Waktu</strong>
              📅 ${eventDate} | ⏰ ${eventTime}
            </div>
            <div class="info-row" style="margin-bottom:0;">
              <strong>Lokasi</strong>
              📍 ${eventLocation}
            </div>
          </div>
        </div>
        <div class="footer">
          Ini adalah e-tiket otomatis. Harap simpan atau tangkap layar (screenshot) e-tiket ini.
        </div>
      </div>
    </body>
    </html>
  `;

  const transporter = createTransporter();
  if (transporter) {
    try {
      await transporter.sendMail({
        from: '"Sistem Tiket Event" <no-reply@company.com>',
        to: toEmail,
        subject: `[E-Tiket] Registrasi Berhasil: ${eventName}`,
        html: htmlContent
      });
      return { sent: true, mode: 'SMTP' };
    } catch (err) {
      console.error('Email SMTP failed:', err);
      return { sent: false, mode: 'SMTP_ERROR', htmlContent };
    }
  } else {
    // Return HTML content for simulated email modal view
    return { sent: true, mode: 'SIMULATED', htmlContent };
  }
};

module.exports = { sendTicketEmail };
