const db = require('../config/database');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// Generate unique stamp ID
const generateUniqueId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `KP-PSW-${timestamp}${random}`;
};

// Create new stamp
const createStamp = async (req, res) => {
  try {
    const stampData = req.body;
    const uniqueId = generateUniqueId();
    
    // Generate QR code URL
    const qrUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify?uid=${uniqueId}`;
    
    // Generate QR code as data URL
    const qrCodeDataUrl = await QRCode.toDataURL(qrUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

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
        qr_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      stampData.info1_type,
      stampData.info1_name,
      stampData.info1_cnic,
      stampData.info1_contact,
      stampData.info1_use_on_form || '',
      stampData.info2_type,
      stampData.info2_name,
      stampData.info2_cnic,
      stampData.info2_contact,
      stampData.info2_use_on_form || '',
      qrCodeDataUrl
    ];

    db.run(sql, params, function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error creating stamp', error: err.message });
      }

      res.status(201).json({
        message: 'Stamp created successfully',
        stamp: {
          id: this.lastID,
          unique_id: uniqueId,
          qr_code: qrCodeDataUrl,
          qr_url: qrUrl
        }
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
    sql = `
      SELECT * FROM stamps 
      WHERE applicant_name LIKE ? 
         OR applicant_cnic LIKE ? 
         OR unique_id LIKE ?
         OR stamp_number LIKE ?
      ORDER BY created_at DESC
    `;
    const searchTerm = `%${search}%`;
    params = [searchTerm, searchTerm, searchTerm, searchTerm];
  }

  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching stamps', error: err.message });
    }
    res.json({ stamps: rows });
  });
};

// Get stamp by ID
const getStampById = (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM stamps WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching stamp', error: err.message });
    }
    if (!row) {
      return res.status(404).json({ message: 'Stamp not found' });
    }
    res.json({ stamp: row });
  });
};

// Get stamp by unique ID (for public verification)
const getStampByUniqueId = (req, res) => {
  const { uid } = req.params;

  db.get('SELECT * FROM stamps WHERE unique_id = ?', [uid], (err, row) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching stamp', error: err.message });
    }
    if (!row) {
      return res.status(404).json({ message: 'Stamp not found' });
    }
    res.json({ stamp: row });
  });
};

// Update stamp
const updateStamp = async (req, res) => {
  try {
    const { id } = req.params;
    const stampData = req.body;

    const sql = `
      UPDATE stamps SET
        stamp_number = ?, stamp_status = ?, total_paid_amount = ?,
        challan_number = ?, challan_type = ?, branch_code = ?, payment_reference = ?,
        payment_date = ?, stamp_amount = ?, stamp_sno = ?, vendor_stamp = ?,
        stamp_paper_type = ?, challan_amount_paid_by = ?, deed_type = ?, court_fee = ?,
        district = ?, tehsil = ?,
        applicant_name = ?, applicant_contact = ?, applicant_cnic = ?, applicant_email = ?,
        info1_type = ?, info1_name = ?, info1_cnic = ?, info1_contact = ?, info1_use_on_form = ?,
        info2_type = ?, info2_name = ?, info2_cnic = ?, info2_contact = ?, info2_use_on_form = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    const params = [
      stampData.stamp_number,
      stampData.stamp_status,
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
      stampData.info1_type,
      stampData.info1_name,
      stampData.info1_cnic,
      stampData.info1_contact,
      stampData.info1_use_on_form || '',
      stampData.info2_type,
      stampData.info2_name,
      stampData.info2_cnic,
      stampData.info2_contact,
      stampData.info2_use_on_form || '',
      id
    ];

    db.run(sql, params, function(err) {
      if (err) {
        return res.status(500).json({ message: 'Error updating stamp', error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ message: 'Stamp not found' });
      }
      res.json({ message: 'Stamp updated successfully' });
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating stamp', error: error.message });
  }
};

// Delete stamp
const deleteStamp = (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM stamps WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Error deleting stamp', error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Stamp not found' });
    }
    res.json({ message: 'Stamp deleted successfully' });
  });
};

// Bulk import from CSV
const bulkImport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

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
                qr_code
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const params = [
              uniqueId,
              row.stamp_number,
              row.stamp_status || 'issued',
              row.total_paid_amount,
              row.challan_number,
              row.challan_type,
              row.branch_code,
              row.payment_reference,
              row.payment_date,
              row.stamp_amount,
              row.stamp_sno,
              row.vendor_stamp || '',
              row.stamp_paper_type,
              row.challan_amount_paid_by,
              row.deed_type,
              row.court_fee || '',
              row.district,
              row.tehsil,
              row.applicant_name,
              row.applicant_contact,
              row.applicant_cnic,
              row.applicant_email || '',
              row.info1_type,
              row.info1_name,
              row.info1_cnic,
              row.info1_contact,
              row.info1_use_on_form || '',
              row.info2_type,
              row.info2_name,
              row.info2_cnic,
              row.info2_contact,
              row.info2_use_on_form || '',
              qrCodeDataUrl
            ];

            await new Promise((resolve, reject) => {
              db.run(sql, params, (err) => {
                if (err) reject(err);
                else resolve();
              });
            });
          } catch (error) {
            errors.push({ row: rowNumber, error: error.message });
          }
        }

        // Delete uploaded file
        fs.unlinkSync(req.file.path);

        res.json({
          message: 'Bulk import completed',
          imported: results.length - errors.length,
          errors: errors
        });
      });
  } catch (error) {
    res.status(500).json({ message: 'Error importing stamps', error: error.message });
  }
};

module.exports = {
  createStamp,
  getAllStamps,
  getStampById,
  getStampByUniqueId,
  updateStamp,
  deleteStamp,
  bulkImport
};
