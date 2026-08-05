require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const QRCode = require('qrcode');
const Stamp = require('../models/Stamp');

const FRONTEND_URL = (process.env.FRONTEND_URL || 'https://estampingkp.online').replace(/\/$/, '');

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const stamps = await Stamp.find({});
  console.log(`Found ${stamps.length} stamps to update`);

  let updated = 0;
  for (const stamp of stamps) {
    const qrUrl = `${FRONTEND_URL}/verify?uid=${stamp.unique_id}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 300, margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
    });
    await Stamp.findByIdAndUpdate(stamp._id, { qr_code: qrCodeDataUrl });
    updated++;
    console.log(`Updated ${updated}/${stamps.length}: ${stamp.unique_id}`);
  }

  console.log('All QR codes regenerated successfully');
  await mongoose.disconnect();
};

run().catch((err) => { console.error(err); process.exit(1); });
