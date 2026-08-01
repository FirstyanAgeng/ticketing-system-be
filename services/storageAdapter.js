const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const { getIsConnected } = require('../config/db');
const Event = require('../models/Event');
const Visitor = require('../models/Visitor');

const DATA_DIR = path.join(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial sample data for seed
const initialEvents = [
  {
    _id: "evt-001",
    title: "Indonesia Tech & AI Summit 2026",
    description: "Konferensi teknologi dan kecerdasan buatan terbesar untuk para profesional, pengembang, dan pemimpin industri digital di Indonesia. Dapatkan wawasan tentang AI, Cloud, dan Cyber Security.",
    date: "2026-08-20",
    time: "09:00 - 16:30 WIB",
    location: "Grand Ballroom Hotel Indonesia Kempinski, Jakarta",
    poster: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&auto=format&fit=crop&q=80",
    quota: 250,
    registeredCount: 3,
    status: "Active",
    category: "Teknologi",
    createdAt: new Date("2026-07-01").toISOString()
  },
  {
    _id: "evt-002",
    title: "Digital Marketing & Growth Lead Workshop",
    description: "Workshop eksklusif strategi marketing berbasis data, SEO, Performance Marketing, dan Lead Generation modern untuk meningkatkan konversi bisnis hingga 300%.",
    date: "2026-08-28",
    time: "13:00 - 17:00 WIB",
    location: "Auditorium Perusahaan Tower Lt. 12, Jakarta Selatan",
    poster: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=1000&auto=format&fit=crop&q=80",
    quota: 100,
    registeredCount: 2,
    status: "Active",
    category: "Business",
    createdAt: new Date("2026-07-10").toISOString()
  },
  {
    _id: "evt-003",
    title: "Executive Networking & Business Pitch Night",
    description: "Malam jejaring khusus bagi para eksekutif, founder startup, dan calon mitra strategis perusahaan untuk mengeksplorasi kolaborasi bisnis tahun 2026.",
    date: "2026-09-05",
    time: "18:30 - 21:30 WIB",
    location: "The Rooftop Lounge, Pacific Place Jakarta",
    poster: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1000&auto=format&fit=crop&q=80",
    quota: 80,
    registeredCount: 1,
    status: "Active",
    category: "Networking",
    createdAt: new Date("2026-07-15").toISOString()
  }
];

const generateSampleQrCode = async (code) => {
  try {
    return await QRCode.toDataURL(code, { width: 300, margin: 2 });
  } catch (err) {
    return '';
  }
};

const initFileDB = async () => {
  if (!fs.existsSync(DB_FILE)) {
    const qr1 = await generateSampleQrCode("TKT-2026-AI881");
    const qr2 = await generateSampleQrCode("TKT-2026-MK204");
    const qr3 = await generateSampleQrCode("TKT-2026-NW990");

    const initialVisitors = [
      {
        _id: "vis-001",
        ticketCode: "TKT-2026-AI881",
        eventId: "evt-001",
        fullName: "Budi Santoso",
        email: "budi.santoso@example.com",
        whatsapp: "081234567890",
        institution: "PT Tech Innovasi Nusantara",
        consentGiven: true,
        status: "Terdaftar",
        registeredAt: new Date("2026-07-20T10:15:00Z").toISOString(),
        checkInAt: null,
        qrCodeUrl: qr1
      },
      {
        _id: "vis-002",
        ticketCode: "TKT-2026-AI882",
        eventId: "evt-001",
        fullName: "Siti Rahmawati",
        email: "siti.rahma@example.com",
        whatsapp: "081987654321",
        institution: "Universitas Indonesia",
        consentGiven: true,
        status: "Hadir",
        registeredAt: new Date("2026-07-21T11:00:00Z").toISOString(),
        checkInAt: new Date("2026-08-01T09:30:00Z").toISOString(),
        qrCodeUrl: qr1
      },
      {
        _id: "vis-003",
        ticketCode: "TKT-2026-AI883",
        eventId: "evt-001",
        fullName: "Ahmad Rizky",
        email: "ahmad.rizky@example.com",
        whatsapp: "085711223344",
        institution: "Gojek Tokopedia",
        consentGiven: true,
        status: "Terdaftar",
        registeredAt: new Date("2026-07-22T14:20:00Z").toISOString(),
        checkInAt: null,
        qrCodeUrl: qr1
      },
      {
        _id: "vis-004",
        ticketCode: "TKT-2026-MK204",
        eventId: "evt-002",
        fullName: "Dewi Lestari",
        email: "dewi.lestari@example.com",
        whatsapp: "081344556677",
        institution: "Agency Kreatif Solusi",
        consentGiven: true,
        status: "Terdaftar",
        registeredAt: new Date("2026-07-23T09:00:00Z").toISOString(),
        checkInAt: null,
        qrCodeUrl: qr2
      },
      {
        _id: "vis-005",
        ticketCode: "TKT-2026-NW990",
        eventId: "evt-003",
        fullName: "Hendra Wijaya",
        email: "hendra.wijaya@example.com",
        whatsapp: "081299887766",
        institution: "Venture Capital Asia",
        consentGiven: true,
        status: "Hadir",
        registeredAt: new Date("2026-07-24T16:45:00Z").toISOString(),
        checkInAt: new Date("2026-08-01T18:40:00Z").toISOString(),
        qrCodeUrl: qr3
      }
    ];

    const initialData = {
      events: initialEvents,
      visitors: initialVisitors
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf8');
  }
};

const readFileDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    return { events: initialEvents, visitors: [] };
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw);
};

const writeFileDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
};

// Initialize file DB on import
initFileDB();

// STORAGE ADAPTER FUNCTIONS

// Get all events
const getEvents = async () => {
  if (getIsConnected()) {
    return await Event.find().sort({ createdAt: -1 }).lean();
  } else {
    const db = readFileDB();
    return db.events;
  }
};

// Get single event
const getEventById = async (id) => {
  if (getIsConnected()) {
    try {
      return await Event.findById(id).lean();
    } catch {
      return null;
    }
  } else {
    const db = readFileDB();
    return db.events.find(e => String(e._id) === String(id)) || null;
  }
};

// Create event
const createEvent = async (eventData) => {
  if (getIsConnected()) {
    const newEvent = new Event(eventData);
    return await newEvent.save();
  } else {
    const db = readFileDB();
    const newEvent = {
      _id: "evt-" + Date.now(),
      registeredCount: 0,
      createdAt: new Date().toISOString(),
      status: "Active",
      ...eventData
    };
    db.events.unshift(newEvent);
    writeFileDB(db);
    return newEvent;
  }
};

// Update event
const updateEvent = async (id, updateData) => {
  if (getIsConnected()) {
    return await Event.findByIdAndUpdate(id, updateData, { new: true }).lean();
  } else {
    const db = readFileDB();
    const idx = db.events.findIndex(e => String(e._id) === String(id));
    if (idx === -1) return null;
    db.events[idx] = { ...db.events[idx], ...updateData };
    writeFileDB(db);
    return db.events[idx];
  }
};

// Delete event
const deleteEvent = async (id) => {
  if (getIsConnected()) {
    await Event.findByIdAndDelete(id);
    await Visitor.deleteMany({ eventId: id });
    return true;
  } else {
    const db = readFileDB();
    db.events = db.events.filter(e => String(e._id) !== String(id));
    db.visitors = db.visitors.filter(v => String(v.eventId) !== String(id));
    writeFileDB(db);
    return true;
  }
};

// Get all visitors with filters
const getVisitors = async ({ eventId, search, status } = {}) => {
  if (getIsConnected()) {
    let query = {};
    if (eventId) query.eventId = eventId;
    if (status) query.status = status;
    if (search) {
      const reg = new RegExp(search, 'i');
      query.$or = [
        { fullName: reg },
        { email: reg },
        { whatsapp: reg },
        { institution: reg },
        { ticketCode: reg }
      ];
    }
    const visitors = await Visitor.find(query).populate('eventId').sort({ registeredAt: -1 }).lean();
    return visitors.map(v => ({
      ...v,
      eventName: v.eventId ? v.eventId.title : 'Event Telah Dihapus'
    }));
  } else {
    const db = readFileDB();
    let result = db.visitors;
    if (eventId) {
      result = result.filter(v => String(v.eventId) === String(eventId));
    }
    if (status) {
      result = result.filter(v => v.status === status);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(v =>
        (v.fullName && v.fullName.toLowerCase().includes(q)) ||
        (v.email && v.email.toLowerCase().includes(q)) ||
        (v.whatsapp && v.whatsapp.includes(q)) ||
        (v.institution && v.institution.toLowerCase().includes(q)) ||
        (v.ticketCode && v.ticketCode.toLowerCase().includes(q))
      );
    }

    // Attach event title
    result = result.map(v => {
      const evt = db.events.find(e => String(e._id) === String(v.eventId));
      return {
        ...v,
        eventName: evt ? evt.title : 'Event Telah Dihapus'
      };
    });

    return result.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));
  }
};

// Get visitor by ticket code
const getVisitorByCode = async (ticketCode) => {
  if (getIsConnected()) {
    const visitor = await Visitor.findOne({ ticketCode: ticketCode.trim().toUpperCase() }).populate('eventId').lean();
    if (!visitor) return null;
    return {
      ...visitor,
      eventName: visitor.eventId ? visitor.eventId.title : 'Event'
    };
  } else {
    const db = readFileDB();
    const visitor = db.visitors.find(v => v.ticketCode.toUpperCase() === ticketCode.trim().toUpperCase());
    if (!visitor) return null;
    const evt = db.events.find(e => String(e._id) === String(visitor.eventId));
    return {
      ...visitor,
      eventName: evt ? evt.title : 'Event',
      eventDetails: evt || null
    };
  }
};

// Create visitor registration
const createVisitor = async (visitorData) => {
  // Generate QR Code
  const qrCodeUrl = await QRCode.toDataURL(visitorData.ticketCode, { width: 300, margin: 2 });
  const payload = { ...visitorData, qrCodeUrl, registeredAt: new Date().toISOString(), status: 'Terdaftar' };

  if (getIsConnected()) {
    const newVisitor = new Visitor(payload);
    await newVisitor.save();
    // Increment event registeredCount
    await Event.findByIdAndUpdate(visitorData.eventId, { $inc: { registeredCount: 1 } });
    return await Visitor.findById(newVisitor._id).populate('eventId').lean();
  } else {
    const db = readFileDB();
    const newVisitor = {
      _id: "vis-" + Date.now(),
      ...payload
    };
    db.visitors.unshift(newVisitor);

    // Increment event registeredCount
    const eventIdx = db.events.findIndex(e => String(e._id) === String(visitorData.eventId));
    if (eventIdx !== -1) {
      db.events[eventIdx].registeredCount = (db.events[eventIdx].registeredCount || 0) + 1;
    }

    writeFileDB(db);
    const evt = db.events.find(e => String(e._id) === String(visitorData.eventId));
    return { ...newVisitor, eventName: evt ? evt.title : 'Event', eventDetails: evt };
  }
};

// Check-in visitor
const checkInVisitor = async (ticketCode) => {
  const code = ticketCode.trim().toUpperCase();
  if (getIsConnected()) {
    const visitor = await Visitor.findOne({ ticketCode: code }).populate('eventId');
    if (!visitor) {
      return { success: false, reason: 'NOT_FOUND', message: 'Tiket tidak ditemukan. Periksa kembali QR Code atau Kode Tiket.' };
    }
    if (visitor.status === 'Hadir') {
      return {
        success: false,
        reason: 'ALREADY_USED',
        message: `Tiket sudah digunakan untuk check-in pada ${new Date(visitor.checkInAt).toLocaleString('id-ID')}`,
        visitor
      };
    }

    visitor.status = 'Hadir';
    visitor.checkInAt = new Date();
    await visitor.save();

    return {
      success: true,
      message: 'Check-in Berhasil! Selamat datang.',
      visitor
    };
  } else {
    const db = readFileDB();
    const idx = db.visitors.findIndex(v => v.ticketCode.toUpperCase() === code);
    if (idx === -1) {
      return { success: false, reason: 'NOT_FOUND', message: 'Tiket tidak ditemukan. Periksa kembali QR Code atau Kode Tiket.' };
    }

    const visitor = db.visitors[idx];
    if (visitor.status === 'Hadir') {
      return {
        success: false,
        reason: 'ALREADY_USED',
        message: `Tiket sudah digunakan untuk check-in pada ${new Date(visitor.checkInAt).toLocaleString('id-ID')}`,
        visitor
      };
    }

    visitor.status = 'Hadir';
    visitor.checkInAt = new Date().toISOString();
    db.visitors[idx] = visitor;
    writeFileDB(db);

    const evt = db.events.find(e => String(e._id) === String(visitor.eventId));
    return {
      success: true,
      message: 'Check-in Berhasil! Selamat datang.',
      visitor: { ...visitor, eventName: evt ? evt.title : 'Event' }
    };
  }
};

// Delete visitor
const deleteVisitor = async (id) => {
  if (getIsConnected()) {
    const visitor = await Visitor.findById(id);
    if (visitor) {
      await Event.findByIdAndUpdate(visitor.eventId, { $inc: { registeredCount: -1 } });
      await Visitor.findByIdAndDelete(id);
    }
    return true;
  } else {
    const db = readFileDB();
    const visitor = db.visitors.find(v => String(v._id) === String(id));
    if (visitor) {
      const eventIdx = db.events.findIndex(e => String(e._id) === String(visitor.eventId));
      if (eventIdx !== -1 && db.events[eventIdx].registeredCount > 0) {
        db.events[eventIdx].registeredCount -= 1;
      }
      db.visitors = db.visitors.filter(v => String(v._id) !== String(id));
      writeFileDB(db);
    }
    return true;
  }
};

// Dashboard Stats summary
const getDashboardStats = async () => {
  const events = await getEvents();
  const visitors = await getVisitors();

  const totalEvents = events.length;
  const totalVisitors = visitors.length;
  const totalAttended = visitors.filter(v => v.status === 'Hadir').length;
  const attendanceRate = totalVisitors > 0 ? Math.round((totalAttended / totalVisitors) * 100) : 0;

  // Count unique companies/institutions
  const uniqueInstitutions = new Set(visitors.map(v => v.institution).filter(i => i && i !== '-')).size;

  return {
    totalEvents,
    totalVisitors,
    totalAttended,
    attendanceRate,
    uniqueInstitutions
  };
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getVisitors,
  getVisitorByCode,
  createVisitor,
  checkInVisitor,
  deleteVisitor,
  getDashboardStats
};
