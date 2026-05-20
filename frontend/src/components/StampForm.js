import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { stampsAPI } from '../services/api';
import './StampForm.css';

function StampForm({ stamp, onClose }) {
  const [formData, setFormData] = useState({
    stamp_number: '',
    stamp_status: 'issued',
    total_paid_amount: '',
    challan_number: '',
    challan_type: 'Judicial',
    branch_code: '',
    payment_reference: '',
    payment_date: new Date().toISOString().split('T')[0],
    stamp_amount: '',
    stamp_sno: '',
    vendor_stamp: '',
    stamp_paper_type: 'Judicial',
    challan_amount_paid_by: '',
    deed_type: '',
    court_fee: '',
    district: '',
    tehsil: '',
    applicant_name: '',
    applicant_contact: '',
    applicant_cnic: '',
    applicant_email: '',
    info1_type: '',
    info1_name: '',
    info1_cnic: '',
    info1_contact: '',
    info1_use_on_form: '',
    info2_type: '',
    info2_name: '',
    info2_cnic: '',
    info2_contact: '',
    info2_use_on_form: '',
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (stamp) {
      setFormData(stamp);
    }
  }, [stamp]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (stamp) {
        await stampsAPI.update(stamp.id, formData);
        toast.success('Stamp updated successfully');
      } else {
        const response = await stampsAPI.create(formData);
        toast.success('Stamp created successfully');
        if (response.data.qr_code) {
          // Could download QR code here
          console.log('QR Code generated:', response.data.qr_code);
        }
      }
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving stamp');
    } finally {
      setLoading(false);
    }
  };

  const sections = [
    {
      title: 'Stamp Details',
      fields: ['stamp_number', 'stamp_status', 'total_paid_amount'],
    },
    {
      title: 'Challan Information',
      fields: [
        'challan_number',
        'challan_type',
        'branch_code',
        'payment_reference',
        'payment_date',
        'stamp_amount',
        'stamp_sno',
        'vendor_stamp',
      ],
    },
    {
      title: 'Deed Detail',
      fields: ['stamp_paper_type', 'challan_amount_paid_by', 'deed_type', 'court_fee'],
    },
    {
      title: 'Location Information',
      fields: ['district', 'tehsil'],
    },
    {
      title: 'Applicant Information',
      fields: ['applicant_name', 'applicant_contact', 'applicant_cnic', 'applicant_email'],
    },
    {
      title: 'Information - Table 1',
      fields: ['info1_type', 'info1_name', 'info1_cnic', 'info1_contact', 'info1_use_on_form'],
    },
    {
      title: 'Information - Table 2',
      fields: ['info2_type', 'info2_name', 'info2_cnic', 'info2_contact', 'info2_use_on_form'],
    },
  ];

  const renderField = (fieldName) => {
    const labels = {
      stamp_number: 'Stamp Number',
      stamp_status: 'Stamp Status',
      total_paid_amount: 'Total Paid Amount',
      challan_number: 'Challan Number',
      challan_type: 'Challan Type',
      branch_code: 'Branch Code',
      payment_reference: 'Payment Reference',
      payment_date: 'Payment Date',
      stamp_amount: 'Stamp Amount',
      stamp_sno: 'Stamp S.No',
      vendor_stamp: 'Vendor Stamp',
      stamp_paper_type: 'Stamp Paper Type',
      challan_amount_paid_by: 'Challan Amount Paid By',
      deed_type: 'Deed Type',
      court_fee: 'Court Fee',
      district: 'District',
      tehsil: 'Tehsil',
      applicant_name: 'Applicant Name',
      applicant_contact: 'Applicant Contact',
      applicant_cnic: 'Applicant CNIC',
      applicant_email: 'Applicant Email',
      info1_type: 'Type',
      info1_name: 'Name',
      info1_cnic: 'CNIC',
      info1_contact: 'Contact',
      info1_use_on_form: 'Use on Form',
      info2_type: 'Type',
      info2_name: 'Name',
      info2_cnic: 'CNIC',
      info2_contact: 'Contact',
      info2_use_on_form: 'Use on Form',
    };

    const isSelect = ['stamp_status', 'challan_type', 'stamp_paper_type'].includes(fieldName);
    const isDate = fieldName === 'payment_date';
    const isEmail = fieldName === 'applicant_email';

    if (isSelect) {
      const options =
        fieldName === 'stamp_status'
          ? ['issued', 'verified', 'cancelled']
          : fieldName === 'stamp_paper_type'
            ? ['Judicial', 'Non-Judicial']
            : ['Judicial', 'Non-Judicial'];

      return (
        <div key={fieldName} className="form-group">
          <label>{labels[fieldName]}</label>
          <select
            name={fieldName}
            value={formData[fieldName]}
            onChange={handleChange}
            required={!fieldName.includes('vendor') && !fieldName.includes('court_fee')}
          >
            <option value="">Select...</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      );
    }

    return (
      <div key={fieldName} className="form-group">
        <label>{labels[fieldName]}</label>
        <input
          type={isDate ? 'date' : isEmail ? 'email' : 'text'}
          name={fieldName}
          value={formData[fieldName]}
          onChange={handleChange}
          required={!fieldName.includes('vendor') && !fieldName.includes('court_fee') && !fieldName.includes('email') && !fieldName.includes('use_on_form')}
          placeholder={labels[fieldName]}
        />
      </div>
    );
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content stamp-form">
        <div className="modal-header">
          <h2>{stamp ? 'Edit Stamp' : 'Add New Stamp'}</h2>
          <button type="button" onClick={onClose} className="close-btn">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-container">
          {sections.map((section) => (
            <div key={section.title} className="form-section">
              <h3>{section.title}</h3>
              <div className="form-grid">
                {section.fields.map((field) => renderField(field))}
              </div>
            </div>
          ))}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Stamp'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StampForm;
