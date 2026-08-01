const storage = require('../services/storageAdapter');
const { sendTicketEmail } = require('../services/emailService');
const ExcelJS = require('exceljs');

// Helper to generate unique ticket code
const generateTicketCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomStr = '';
  for (let i = 0; i < 5; i++) {
    randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const year = new Date().getFullYear();
  return `TKT-${year}-${randomStr}`;
};

// Register Visitor
exports.registerVisitor = async (req, res) => {
  try {
    const { eventId, fullName, email, whatsapp, institution, consentGiven } = req.body;

    if (!eventId || !fullName || !email || !whatsapp) {
      return res.status(400).json({ success: false, message: 'Harap lengkapi semua field wajib (Nama, Email, WhatsApp, & Event).' });
    }

    if (!consentGiven) {
      return res.status(400).json({ success: false, message: 'Persetujuan (Consent) wajib dicentang untuk pendaftaran.' });
    }

    // Verify Event Quota
    const event = await storage.getEventById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event tidak ditemukan.' });
    }

    if (event.status !== 'Active') {
      return res.status(400).json({ success: false, message: 'Pendaftaran untuk event ini telah ditutup.' });
    }

    if (event.registeredCount >= event.quota) {
      return res.status(400).json({ success: false, message: 'Maaf, kuota pendaftaran untuk event ini telah habis.' });
    }

    // Generate unique code & create record
    const ticketCode = generateTicketCode();

    const visitor = await storage.createVisitor({
      ticketCode,
      eventId,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      whatsapp: whatsapp.trim(),
      institution: institution ? institution.trim() : '-',
      consentGiven: Boolean(consentGiven)
    });

    // Send email / produce HTML payload
    const emailResult = await sendTicketEmail({
      toEmail: visitor.email,
      visitorName: visitor.fullName,
      ticketCode: visitor.ticketCode,
      eventName: event.title,
      eventDate: event.date,
      eventTime: event.time,
      eventLocation: event.location,
      qrCodeUrl: visitor.qrCodeUrl
    });

    res.status(201).json({
      success: true,
      data: visitor,
      emailResult,
      message: 'Pendaftaran berhasil! E-Tiket Anda siap.'
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: error.message || 'Terjadi kesalahan sistem saat pendaftaran.' });
  }
};

// Get All Visitors
exports.getVisitors = async (req, res) => {
  try {
    const { eventId, search, status } = req.query;
    const visitors = await storage.getVisitors({ eventId, search, status });
    res.json({ success: true, data: visitors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Ticket details by Ticket Code
exports.getTicketByCode = async (req, res) => {
  try {
    const { code } = req.params;
    const visitor = await storage.getVisitorByCode(code);
    if (!visitor) {
      return res.status(404).json({ success: false, message: 'Tiket tidak ditemukan atau kode tidak valid.' });
    }
    res.json({ success: true, data: visitor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete Visitor
exports.deleteVisitor = async (req, res) => {
  try {
    await storage.deleteVisitor(req.params.id);
    res.json({ success: true, message: 'Data visitor berhasil dihapus.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Dashboard Stats
exports.getStats = async (req, res) => {
  try {
    const stats = await storage.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Export Visitors to Excel (.xlsx) / CSV
exports.exportVisitors = async (req, res) => {
  try {
    const { eventId, format = 'xlsx' } = req.query;
    const visitors = await storage.getVisitors({ eventId });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Company Event System';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('Database Visitor');

    worksheet.columns = [
      { header: 'No', key: 'no', width: 6 },
      { header: 'Kode Tiket', key: 'ticketCode', width: 18 },
      { header: 'Nama Lengkap', key: 'fullName', width: 26 },
      { header: 'Email', key: 'email', width: 28 },
      { header: 'Nomor WhatsApp', key: 'whatsapp', width: 18 },
      { header: 'Instansi / Perusahaan', key: 'institution', width: 26 },
      { header: 'Persetujuan Data (Consent)', key: 'consentGiven', width: 20 },
      { header: 'Nama Event', key: 'eventName', width: 32 },
      { header: 'Status Kehadiran', key: 'status', width: 16 },
      { header: 'Waktu Pendaftaran', key: 'registeredAt', width: 22 },
      { header: 'Waktu Check-in', key: 'checkInAt', width: 22 }
    ];

    // Style Header Row
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '1E1B4B' }
    };
    worksheet.getRow(1).height = 28;
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    // Add Data
    visitors.forEach((v, index) => {
      const row = worksheet.addRow({
        no: index + 1,
        ticketCode: v.ticketCode,
        fullName: v.fullName,
        email: v.email,
        whatsapp: v.whatsapp,
        institution: v.institution || '-',
        consentGiven: v.consentGiven ? 'Disetujui' : 'Tidak',
        eventName: v.eventName || '-',
        status: v.status,
        registeredAt: v.registeredAt ? new Date(v.registeredAt).toLocaleString('id-ID') : '-',
        checkInAt: v.checkInAt ? new Date(v.checkInAt).toLocaleString('id-ID') : '-'
      });

      row.height = 22;
      row.alignment = { vertical: 'middle' };
      // Center code & status
      row.getCell('no').alignment = { vertical: 'middle', horizontal: 'center' };
      row.getCell('ticketCode').alignment = { vertical: 'middle', horizontal: 'center' };
      row.getCell('status').alignment = { vertical: 'middle', horizontal: 'center' };
      row.getCell('consentGiven').alignment = { vertical: 'middle', horizontal: 'center' };
    });

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=Database_Visitor_${Date.now()}.csv`);
      await workbook.csv.write(res);
      res.end();
    } else {
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=Database_Visitor_${Date.now()}.xlsx`);
      await workbook.xlsx.write(res);
      res.end();
    }

  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
