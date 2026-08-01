require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Event = require('./models/Event');
const Visitor = require('./models/Visitor');

const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ticketing-system';

const seedDatabase = async () => {
  try {
    console.log(`📡 Connecting to MongoDB at ${mongoURI}...`);
    await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 });
    console.log('✅ Connected to MongoDB.');

    // Clear existing collections if requested
    await Event.deleteMany({});
    await Visitor.deleteMany({});
    console.log('🧹 Cleared existing Event and Visitor collections.');

    // Read seed source from db.json if exists
    const dbFile = path.join(__dirname, 'data', 'db.json');
    let sourceEvents = [];
    let sourceVisitors = [];

    if (fs.existsSync(dbFile)) {
      const rawData = fs.readFileSync(dbFile, 'utf8');
      const parsed = JSON.parse(rawData);
      sourceEvents = parsed.events || [];
      sourceVisitors = parsed.visitors || [];
    }

    if (sourceEvents.length === 0) {
      console.log('⚠️ No source data found in db.json. Aborting seed.');
      process.exit(0);
    }

    const eventIdMap = {};

    // Seed Events
    for (const evt of sourceEvents) {
      const newEvt = new Event({
        title: evt.title,
        description: evt.description,
        date: evt.date,
        time: evt.time,
        location: evt.location,
        poster: evt.poster || '',
        quota: evt.quota || 100,
        registeredCount: 0,
        status: evt.status || 'Active',
        category: evt.category || 'General',
        createdAt: evt.createdAt || new Date()
      });
      const savedEvt = await newEvt.save();
      eventIdMap[evt._id] = savedEvt._id;
      console.log(`📌 Seeded Event: "${savedEvt.title}" (ID: ${savedEvt._id})`);
    }

    // Seed Visitors
    for (const vis of sourceVisitors) {
      const mappedEventId = eventIdMap[vis.eventId];
      if (mappedEventId) {
        const newVis = new Visitor({
          ticketCode: vis.ticketCode,
          eventId: mappedEventId,
          fullName: vis.fullName,
          email: vis.email,
          whatsapp: vis.whatsapp,
          institution: vis.institution || '-',
          consentGiven: vis.consentGiven ?? true,
          status: vis.status || 'Terdaftar',
          registeredAt: vis.registeredAt || new Date(),
          checkInAt: vis.checkInAt || null,
          qrCodeUrl: vis.qrCodeUrl || ''
        });
        await newVis.save();

        // Increment event registered count
        await Event.findByIdAndUpdate(mappedEventId, { $inc: { registeredCount: 1 } });
        console.log(`👤 Seeded Visitor: "${newVis.fullName}" [${newVis.ticketCode}]`);
      }
    }

    console.log('🎉 Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding Error:', err.message);
    process.exit(1);
  }
};

seedDatabase();
