const storage = require('../services/storageAdapter');

// Validate and process Check-in
exports.processCheckIn = async (req, res) => {
  try {
    const { ticketCode } = req.body;
    if (!ticketCode) {
      return res.status(400).json({
        success: false,
        reason: 'INVALID_INPUT',
        message: 'Kode tiket atau hasil pindai QR Code tidak boleh kosong.'
      });
    }

    const result = await storage.checkInVisitor(ticketCode);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: result.message,
      data: result.visitor
    });

  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({
      success: false,
      reason: 'SERVER_ERROR',
      message: error.message || 'Terjadi kesalahan internal saat memproses check-in.'
    });
  }
};
