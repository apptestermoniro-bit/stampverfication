const QRCode = require('qrcode');
const fs = require('fs');
const csv = require('csv-parser');
const Stamp = require('../models/Stamp');

const FRONTEND_BASE = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');

const generateUniqueId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `KP-PSW-${timestamp}${random}`;
};

const extractInfoRows = (stampData) => {
  if (stampData.info_rows) {
    try {
      return typeof stampData.info_rows === 'string'
        ? JSON.parse(stampData.info_rows)
        : stampData.info_rows;
    } catch { return []; }
  }
  // Legacy fallback
  const rows = [];
  let i = 1;
  while (stampData[`info${i}_name`] !== undefined) {
    rows.push({
      type: stampData[`info${i}_type`] || '',
      name: stampData[`info${i}_name`] || '',
      cnic: stampData[`info${i}_cnic`] || '',
      contact: stampData[`info${i}_contact`] || '',
      use_on_form: stampData[`info${i}_use_on_form`] || '',
    });
    i++;
  }
  return rows;
};

// Serialize a Mongo doc to the shape the frontend expects
const serialize = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  obj.id = obj._id;
  obj.created_at = obj.createdAt;
  obj.updated_at = obj.updatedAt;
  // Expand info_rows to legacy flat keys so Verify.js still works
  if (Array.isArray(obj.info_rows)) {
    obj.info_rows.forEach((r, i) => {
      const n = i + 1;
      obj[`info${n}_type`] = r.type || '';
      obj[`info${n}_name`] = r.name || '';
      obj[`info${n}_cnic`] = r.cnic || '';
      obj[`info${n}_contact`] = r.contact || '';
      obj[`info${n}_use_on_form`] = r.use_on_form || '';
    });
  }
  return obj;
};

// Create stamp
const createStamp = async (req, res) => {
  try {
    const stampData = req.body;
    const uniqueId = generateUniqueId();
    const qrUrl = `${FRONTEND_BASE}/verify?uid=${uniqueId}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 300, margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
    });

    const infoRows = extractInfoRows(stampData);

    const stamp = await Stamp.create({
      unique_id: uniqueId,
      stamp_number: stampData.stamp_number,
      stamp_status: stampData.stamp_status || 'issued',
      total_paid_amount: stampData.total_paid_amount || '',
      challan_number: stampData.challan_number || '',
      challan_type: stampData.challan_type || '',
      branch_code: stampData.branch_code || '',
      payment_reference: stampData.payment_reference || '',
      payment_date: stampData.payment_date || '',
      stamp_amount: stampData.stamp_amount || '',
      stamp_sno: stampData.stamp_sno || '',
      vendor_stamp: stampData.vendor_stamp || '',
      stamp_paper_type: stampData.stamp_paper_type || '',
      challan_amount_paid_by: stampData.challan_amount_paid_by || '',
      deed_type: stampData.deed_type || '',
      court_fee: stampData.court_fee || '',
      district: stampData.district || '',
      tehsil: stampData.tehsil || '',
      applicant_name: stampData.applicant_name || '',
      applicant_contact: stampData.applicant_contact || '',
      applicant_cnic: stampData.applicant_cnic || '',
      applicant_email: stampData.applicant_email || '',
      info_rows: infoRows,
      qr_code: qrCodeDataUrl,
    });

    res.status(201).json({
      message: 'Stamp created successfully',
      stamp: { id: stamp._id, unique_id: uniqueId, qr_code: qrCodeDataUrl, qr_url: qrUrl },
    });
  } catch (err) {
    res.status(500).json({ message: 'Error creating stamp', error: err.message });
  }
};

// Get all stamps (with optional search + pagination)
const getAllStamps = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let query = {};
    if (search) {
      const s = new RegExp(search, 'i');
      query = { $or: [{ applicant_name: s }, { applicant_cnic: s }, { unique_id: s }, { stamp_number: s }] };
    }

    const [stamps, total] = await Promise.all([
      Stamp.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Stamp.countDocuments(query),
    ]);

    res.json({
      stamps: stamps.map(serialize),
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stamps', error: err.message });
  }
};

const getStampById = async (req, res) => {
  try {
    const stamp = await Stamp.findById(req.params.id);
    if (!stamp) return res.status(404).json({ message: 'Stamp not found' });
    res.json({ stamp: serialize(stamp) });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stamp', error: err.message });
  }
};

const getStampByUniqueId = async (req, res) => {
  try {
    const stamp = await Stamp.findOne({ unique_id: req.params.uid });
    if (!stamp) return res.status(404).json({ message: 'Stamp not found' });
    res.json({ stamp: serialize(stamp) });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stamp', error: err.message });
  }
};

// Generate QR code on-the-fly with current FRONTEND_URL
const generateQRCode = async (req, res) => {
  try {
    const stamp = await Stamp.findOne({ unique_id: req.params.uid });
    if (!stamp) return res.status(404).json({ message: 'Stamp not found' });

    // Generate fresh QR code with current environment URL
    const qrUrl = `${FRONTEND_BASE}/verify?uid=${stamp.unique_id}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 300, 
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
    });

    res.json({ 
      qr_code: qrCodeDataUrl,
      qr_url: qrUrl,
      unique_id: stamp.unique_id
    });
  } catch (err) {
    res.status(500).json({ message: 'Error generating QR code', error: err.message });
  }
};

// Update stamp
const updateStamp = async (req, res) => {
  try {
    const stampData = req.body;
    const infoRows = extractInfoRows(stampData);

    const updated = await Stamp.findByIdAndUpdate(
      req.params.id,
      {
        stamp_number: stampData.stamp_number,
        stamp_status: stampData.stamp_status,
        total_paid_amount: stampData.total_paid_amount || '',
        challan_number: stampData.challan_number || '',
        challan_type: stampData.challan_type || '',
        branch_code: stampData.branch_code || '',
        payment_reference: stampData.payment_reference || '',
        payment_date: stampData.payment_date || '',
        stamp_amount: stampData.stamp_amount || '',
        stamp_sno: stampData.stamp_sno || '',
        vendor_stamp: stampData.vendor_stamp || '',
        stamp_paper_type: stampData.stamp_paper_type || '',
        challan_amount_paid_by: stampData.challan_amount_paid_by || '',
        deed_type: stampData.deed_type || '',
        court_fee: stampData.court_fee || '',
        district: stampData.district || '',
        tehsil: stampData.tehsil || '',
        applicant_name: stampData.applicant_name || '',
        applicant_contact: stampData.applicant_contact || '',
        applicant_cnic: stampData.applicant_cnic || '',
        applicant_email: stampData.applicant_email || '',
        info_rows: infoRows,
      },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Stamp not found' });
    res.json({ message: 'Stamp updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating stamp', error: err.message });
  }
};

const deleteStamp = async (req, res) => {
  try {
    const result = await Stamp.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ message: 'Stamp not found' });
    res.json({ message: 'Stamp deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting stamp', error: err.message });
  }
};

const bulkImport = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const results = [];
    const errors = [];
    let rowNumber = 0;

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', async () => {
        for (const row of results) {
          rowNumber++;
          try {
            const uniqueId = generateUniqueId();
            const qrUrl = `${FRONTEND_BASE}/verify?uid=${uniqueId}`;
            const qrCodeDataUrl = await QRCode.toDataURL(qrUrl, { width: 300, margin: 2 });
            const infoRows = extractInfoRows(row);

            await Stamp.create({
              unique_id: uniqueId,
              stamp_number: row.stamp_number || '',
              stamp_status: row.stamp_status || 'issued',
              total_paid_amount: row.total_paid_amount || '',
              challan_number: row.challan_number || '',
              challan_type: row.challan_type || '',
              branch_code: row.branch_code || '',
              payment_reference: row.payment_reference || '',
              payment_date: row.payment_date || '',
              stamp_amount: row.stamp_amount || '',
              stamp_sno: row.stamp_sno || '',
              vendor_stamp: row.vendor_stamp || '',
              stamp_paper_type: row.stamp_paper_type || '',
              challan_amount_paid_by: row.challan_amount_paid_by || '',
              deed_type: row.deed_type || '',
              court_fee: row.court_fee || '',
              district: row.district || '',
              tehsil: row.tehsil || '',
              applicant_name: row.applicant_name || '',
              applicant_contact: row.applicant_contact || '',
              applicant_cnic: row.applicant_cnic || '',
              applicant_email: row.applicant_email || '',
              info_rows: infoRows,
              qr_code: qrCodeDataUrl,
            });
          } catch (error) {
            errors.push({ row: rowNumber, error: error.message });
          }
        }
        fs.unlinkSync(req.file.path);
        res.json({ message: 'Bulk import completed', imported: results.length - errors.length, errors });
      });
  } catch (err) {
    res.status(500).json({ message: 'Error importing stamps', error: err.message });
  }
};

module.exports = { createStamp, getAllStamps, getStampById, getStampByUniqueId, generateQRCode, updateStamp, deleteStamp, bulkImport };
