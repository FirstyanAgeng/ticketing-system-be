const mongoose = require('mongoose');

let isConnected = false;

const autoSeedIfEmpty = async () => {
  try {
    const Event = require('../models/Event');
    const Visitor = require('../models/Visitor');
    const fs = require('fs');
    const path = require('path');

    const count = await Event.countDocuments();
    if (count === 0) {
      console.log('[Database] MongoDB is empty. Auto-seeding initial data from db.json...');
      const dbFile = path.join(__dirname, '../data/db.json');
      if (fs.existsSync(dbFile)) {
        const raw = fs.readFileSync(dbFile, 'utf8');
        const parsed = JSON.parse(raw);
        const sourceEvents = parsed.events || [];
        const sourceVisitors = parsed.visitors || [];

        const eventIdMap = {};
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
          const saved = await newEvt.save();
          eventIdMap[evt._id] = saved._id;
        }

        for (const vis of sourceVisitors) {
          const mappedEvtId = eventIdMap[vis.eventId];
          if (mappedEvtId) {
            const newVis = new Visitor({
              ticketCode: vis.ticketCode,
              eventId: mappedEvtId,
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
            await Event.findByIdAndUpdate(mappedEvtId, { $inc: { registeredCount: 1 } });
          }
        }
        console.log('[Database] Auto-seeding completed successfully.');
      }
    }
  } catch (err) {
    console.error('[Database] Auto-seeding note:', err.message);
  }
};

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ticketing-system';
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000
    });
    isConnected = true;
    console.log(`[Database] MongoDB connected successfully to ${mongoURI}`);
    await autoSeedIfEmpty();
  } catch (error) {
    isConnected = false;
    console.log(`[Database] MongoDB connection skipped (${error.message}). Using persistent JSON storage fallback.`);
  }
};

const getIsConnected = () => isConnected;

module.exports = { connectDB, getIsConnected };
