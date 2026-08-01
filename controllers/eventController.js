const storage = require('../services/storageAdapter');

// Get all events
exports.getEvents = async (req, res) => {
  try {
    const events = await storage.getEvents();
    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single event by ID
exports.getEventById = async (req, res) => {
  try {
    const event = await storage.getEventById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event tidak ditemukan' });
    }
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create event
exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, time, location, poster, quota, category, status } = req.body;
    if (!title || !description || !date || !time || !location) {
      return res.status(400).json({ success: false, message: 'Harap isi seluruh field wajib' });
    }

    const event = await storage.createEvent({
      title,
      description,
      date,
      time,
      location,
      poster: poster || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&auto=format&fit=crop&q=80',
      quota: parseInt(quota) || 100,
      category: category || 'General',
      status: status || 'Active'
    });

    res.status(201).json({ success: true, data: event, message: 'Event berhasil dibuat' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update event
exports.updateEvent = async (req, res) => {
  try {
    const updated = await storage.updateEvent(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Event tidak ditemukan' });
    }
    res.json({ success: true, data: updated, message: 'Event berhasil diperbarui' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete event
exports.deleteEvent = async (req, res) => {
  try {
    await storage.deleteEvent(req.params.id);
    res.json({ success: true, message: 'Event dan data pendaftar terkait berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
