const db = require('../config/database');
const QRCode = require('qrcode');
const fs = require('fs');
const csv = require('csv-parser');

// Add info_rows column if it doesn't exist (safe migration)
db.run(`ALTER TABLE stamps ADD COLUMN info_rows TEXT`, () => {});

const generateUniqueId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `KP-PSW-${timestamp}${random}`;
};

// Extract info rows from request body (supports both dynamic and legacy format)
const extractInfoRows = (stampData) => {
  // New format: info_rows JSON array sent from frontend
  if (stampData.info_rows) {
    try {
      return typeof stampData.info_rows === 'string'
        ? JSON.parse(stampData.info_rows)
        : stampData.info_rows;
    } catch { return []; }
  }
  // Legacy fallback: info1_*, info2_*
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

// Flatten first 2 rows to legacy columns for backward compat
const flattenLegacy = (rows) => {
  const r1 = rows[0] || {};
  const r2 = rows[1] || {};
  return {
    info1_type: r1.type || '',
    info1_name: r1.name || '',
    info1_cnic: r1.cnic || '',
    info1_contact: r1.contact || '',
    info1_use_on_form: r1.use_on_form || '',
    info2_type: r2.type || '',
    info2_name: r2.name || '',
    info2_cnic: r2.cnic || '',
    info2_contact: r2.contact || '',
    info2_use_on_form: r2.use_on_form || '',
  };
};

// Create new stamp
const createStamp = async (req, res) => {
  try {
    const stampData = req.body;
    const uniqueId = generateUniqueId();
    const qrUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify?uid=${uniqueId}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 300, margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' }
    });

    const infoRows = extractInfoRows(stampData);
    const legacy = flattenLegacy(infoRows);
    const infoRowsJson = JSON.stringify(infoRows);

    const sql = `
      INSERT INTO stamps (
        unique_id, stamp_number, stamp_status, total_paid_amount,
        challan_number, challan_type, branch_code, payment_reference,
        payment_date, stamp_amount, stamp_sno, vendor_stamp,
        stamp_paper_type, challan_amount_paid_by, deed_type, court_fee,
        district, tehsil,
        applicant_name, applicant_contact, applicant_cnic, applicant_email,
        info1_type, info1_name, info1_cnic, info1_contact, info1_use_on_form,
        info2_type, info2_name, info2_cnic, info2_contact, info2_use_on_form,
        info_rows, qr_code
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `;

    const params = [
      uniqueId,
      stampData.stamp_number,
      stampData.stamp_status || 'issued',
      stampData.total_paid_amount,
      stampData.challan_number,
      stampData.challan_type,
      stampData.branch_code,
      stampData.payment_reference,
      stampData.payment_date,
      stampData.stamp_amount,
      stampData.stamp_sno,
      stampData.vendor_stamp || '',
      stampData.stamp_paper_type,
      stampData.challan_amount_paid_by,
      stampData.deed_type,
      stampData.court_fee || '',
      stampData.district,
      stampData.tehsil,
      stampData.applicant_name,
      stampData.applicant_contact,
      stampData.applicant_cnic,
      stampData.applicant_email || '',
      legacy.info1_type, legacy.info1_name, legacy.info1_cnic, legacy.info1_contact, legacy.info1_use_on_form,
      legacy.info2_type, legacy.info2_name, legacy.info2_cnic, legacy.info2_contact, legacy.info2_use_on_form,
      infoRowsJson,
      qrCodeDataUrl
    ];

    db.run(sql, params, function (err) {
      if (err) return res.status(500).json({ message: 'Error creating stamp', error: err.message });
      res.status(201).json({
        message: 'Stamp created successfully',
        stamp: { id: this.lastID, unique_id: uniqueId, qr_code: qrCodeDataUrl, qr_url: qrUrl }
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating stamp', error: error.message });
  }
};

// Get all stamps
const getAllStamps = (req, res) => {
  const { search } = req.query;
  let sql = 'SELECT * FROM stamps ORDER BY created_at DESC';
  let params = [];
  if (search) {
    sql = `SELECT * FROM stamps WHERE applicant_name LIKE ? OR applicant_cnic LIKE ? OR unique_id LIKE ? OR stamp_number LIKE ? ORDER BY created_at DESC`;
    const s = `%${search}%`;
    params = [s, s, s, s];
  }
  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ message: 'Error fetching stamps', error: err.message });
    // Parse info_rows JSON for each stamp
    const stamps = rows.map(parseInfoRows);
    res.json({ stamps });
  });
};

// Parse info_rows from JSON string back to array and attach dynamic keys
const parseInfoRows = (row) => {
  if (row.info_rows) {
    try {
      const rows = typeof row.info_rows === 'string' ? JSON.parse(row.info_rows) : row.info_rows;
      rows.forEach((r, i) => {
        const n = i + 1;
        row[`info${n}_type`] = r.type || '';
        row[`info${n}_name`] = r.name || '';
        row[`info${n}_cnic`] = r.cnic || '';
        row[`info${n}_contact`] = r.contact || '';
        row[`info${n}_use_on_form`] = r.use_on_form || '';
      });
    } catch {}
  }
  return row;
};

const getStampById = (req, res) => {
  db.get('SELECT * FROM stamps WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ message: 'Error fetching stamp', error: err.message });
    if (!row) return res.status(404).json({ message: 'Stamp not found' });
    res.json({ stamp: parseInfoRows(row) });
  });
};

const getStampByUniqueId = (req, res) => {
  db.get('SELECT * FROM stamps WHERE unique_id = ?', [req.params.uid], (err, row) => {
    if (err) return res.status(500).json({ message: 'Error fetching stamp', error: err.message });
    if (!row) return res.status(404).json({ message: 'Stamp not found' });
    res.json({ stamp: parseInfoRows(row) });
  });
};

// Update stamp
const updateStamp = async (req, res) => {
  try {
    const { id } = req.params;
    const stampData = req.body;
    const infoRows = extractInfoRows(stampData);
    const legacy = flattenLegacy(infoRows);
    const infoRowsJson = JSON.stringify(infoRows);

    const sql = `
      UPDATE stamps SET
        stamp_number=?, stamp_status=?, total_paid_amount=?,
        challan_number=?, challan_type=?, branch_code=?, payment_reference=?,
        payment_date=?, stamp_amount=?, stamp_sno=?, vendor_stamp=?,
        stamp_paper_type=?, challan_amount_paid_by=?, deed_type=?, court_fee=?,
        district=?, tehsil=?,
        applicant_name=?, applicant_contact=?, applicant_cnic=?, applicant_email=?,
        info1_type=?, info1_name=?, info1_cnic=?, info1_contact=?, info1_use_on_form=?,
        info2_type=?, info2_name=?, info2_cnic=?, info2_contact=?, info2_use_on_form=?,
        info_rows=?, updated_at=CURRENT_TIMESTAMP
      WHERE id=?
    `;

    const params = [
      stampData.stamp_number, stampData.stamp_status, stampData.total_paid_amount,
      stampData.challan_number, stampData.challan_type, stampData.branch_code, stampData.payment_reference,
      stampData.payment_date, stampData.stamp_amount, stampData.stamp_sno, stampData.vendor_stamp || '',
      stampData.stamp_paper_type, stampData.challan_amount_paid_by, stampData.deed_type, stampData.court_fee || '',
      stampData.district, stampData.tehsil,
      stampData.applicant_name, stampData.applicant_contact, stampData.applicant_cnic, stampData.applicant_email || '',
      legacy.info1_type, legacy.info1_name, legacy.info1_cnic, legacy.info1_contact, legacy.info1_use_on_form,
      legacy.info2_type, legacy.info2_name, legacy.info2_cnic, legacy.info2_contact, legacy.info2_use_on_form,
      infoRowsJson,
      id
    ];

    db.run(sql, params, function (err) {
      if (err) return res.status(500).json({ message: 'Error updating stamp', error: err.message });
      if (this.changes === 0) return res.status(404).json({ message: 'Stamp not found' });
      res.json({ message: 'Stamp updated successfully' });
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating stamp', error: error.message });
  }
};

const deleteStamp = (req, res) => {
  db.run('DELETE FROM stamps WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ message: 'Error deleting stamp', error: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Stamp not found' });
    res.json({ message: 'Stamp deleted successfully' });
  });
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
            const qrUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify?uid=${uniqueId}`;
            const qrCodeDataUrl = await QRCode.toDataURL(qrUrl, { width: 300, margin: 2 });
            const infoRows = extractInfoRows(row);
            const legacy = flattenLegacy(infoRows);

            await new Promise((resolve, reject) => {
              db.run(`INSERT INTO stamps (
                unique_id,stamp_number,stamp_status,total_paid_amount,
                challan_number,challan_type,branch_code,payment_reference,
                payment_date,stamp_amount,stamp_sno,vendor_stamp,
                stamp_paper_type,challan_amount_paid_by,deed_type,court_fee,
                district,tehsil,applicant_name,applicant_contact,applicant_cnic,applicant_email,
                info1_type,info1_name,info1_cnic,info1_contact,info1_use_on_form,
                info2_type,info2_name,info2_cnic,info2_contact,info2_use_on_form,
                info_rows,qr_code
              ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
              [
                uniqueId, row.stamp_number, row.stamp_status||'issued', row.total_paid_amount,
                row.challan_number, row.challan_type, row.branch_code, row.payment_reference,
                row.payment_date, row.stamp_amount, row.stamp_sno, row.vendor_stamp||'',
                row.stamp_paper_type, row.challan_amount_paid_by, row.deed_type, row.court_fee||'',
                row.district, row.tehsil, row.applicant_name, row.applicant_contact, row.applicant_cnic, row.applicant_email||'',
                legacy.info1_type, legacy.info1_name, legacy.info1_cnic, legacy.info1_contact, legacy.info1_use_on_form,
                legacy.info2_type, legacy.info2_name, legacy.info2_cnic, legacy.info2_contact, legacy.info2_use_on_form,
                JSON.stringify(infoRows), qrCodeDataUrl
              ], (err) => err ? reject(err) : resolve());
            });
          } catch (error) {
            errors.push({ row: rowNumber, error: error.message });
          }
        }
        fs.unlinkSync(req.file.path);
        res.json({ message: 'Bulk import completed', imported: results.length - errors.length, errors });
      });
  } catch (error) {
    res.status(500).json({ message: 'Error importing stamps', error: error.message });
  }
};

module.exports = { createStamp, getAllStamps, getStampById, getStampByUniqueId, updateStamp, deleteStamp, bulkImport };
