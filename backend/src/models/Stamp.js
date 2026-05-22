const mongoose = require('mongoose');

const infoRowSchema = new mongoose.Schema({
  type:        { type: String, default: '' },
  name:        { type: String, default: '' },
  cnic:        { type: String, default: '' },
  contact:     { type: String, default: '' },
  use_on_form: { type: String, default: '' },
}, { _id: false });

const stampSchema = new mongoose.Schema({
  unique_id:             { type: String, required: true, unique: true },
  stamp_number:          { type: String, required: true },
  stamp_status:          { type: String, default: 'issued' },
  total_paid_amount:     { type: String, default: '' },

  // Challan
  challan_number:        { type: String, default: '' },
  challan_type:          { type: String, default: '' },
  branch_code:           { type: String, default: '' },
  payment_reference:     { type: String, default: '' },
  payment_date:          { type: String, default: '' },
  stamp_amount:          { type: String, default: '' },
  stamp_sno:             { type: String, default: '' },
  vendor_stamp:          { type: String, default: '' },

  // Deed
  stamp_paper_type:      { type: String, default: '' },
  challan_amount_paid_by:{ type: String, default: '' },
  deed_type:             { type: String, default: '' },
  court_fee:             { type: String, default: '' },

  // Location
  district:              { type: String, default: '' },
  tehsil:                { type: String, default: '' },

  // Applicant
  applicant_name:        { type: String, default: '' },
  applicant_contact:     { type: String, default: '' },
  applicant_cnic:        { type: String, default: '' },
  applicant_email:       { type: String, default: '' },

  // Dynamic info rows
  info_rows:             { type: [infoRowSchema], default: [] },

  qr_code:               { type: String, default: '' },
}, { timestamps: true });

// Text index for search
stampSchema.index({
  applicant_name: 'text',
  applicant_cnic: 'text',
  unique_id: 'text',
  stamp_number: 'text',
});

module.exports = mongoose.model('Stamp', stampSchema);
