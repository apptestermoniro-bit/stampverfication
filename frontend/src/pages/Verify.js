import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { stampsAPI } from '../services/api';
import './Verify.css';

function Verify() {
  const [searchParams] = useSearchParams();
  const [stamp, setStamp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [manualUid, setManualUid] = useState('');
  const [showQRScanner, setShowQRScanner] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const uid = searchParams.get('uid');

  useEffect(() => {
    if (uid) {
      fetchStampData(uid);
    }
  }, [uid]);

  const fetchStampData = async (stampUid) => {
    try {
      setLoading(true);
      const response = await stampsAPI.verify(stampUid);
      setStamp(response.data.stamp);
    } catch (error) {
      toast.error('Stamp not found or invalid QR code');
      setStamp(null);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (manualUid.trim()) {
      fetchStampData(manualUid.trim());
      setManualUid('');
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setShowQRScanner(true);
      }
    } catch (error) {
      toast.error('Unable to access camera');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      setShowQRScanner(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!stamp && !showQRScanner) {
    return (
      <div className="verify-page">
        <div className="verify-container">
          <div className="verify-header">
            <h1>📋 Stamp Verification System</h1>
            <p>Scan QR code or enter Stamp ID to verify</p>
          </div>

          <div className="verify-options">
            <div className="option-card">
              <h3>Manual Input</h3>
              <form onSubmit={handleManualSearch}>
                <input
                  type="text"
                  placeholder="Enter Stamp ID (e.g., KP-PSW-XXXXXXXXX)"
                  value={manualUid}
                  onChange={(e) => setManualUid(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
              </form>
            </div>

            <div className="divider">OR</div>

            <div className="option-card">
              <h3>Scan QR Code</h3>
              <p>Use your device camera to scan the QR code</p>
              <button onClick={startCamera} className="btn btn-primary">
                📱 Open Camera
              </button>
            </div>
          </div>

          {loading && <div className="loading">Verifying stamp...</div>}
        </div>
      </div>
    );
  }

  if (showQRScanner) {
    return (
      <div className="verify-page">
        <div className="scanner-container">
          <h2>Point Camera at QR Code</h2>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="video-feed"
          />
          <button onClick={stopCamera} className="btn btn-danger">
            Close Camera
          </button>
        </div>
      </div>
    );
  }

  // Display stamp details
  return (
    <div className="verify-page print-friendly">
      <button
        onClick={() => setStamp(null)}
        className="btn btn-secondary back-btn no-print"
      >
        ← Back
      </button>

      <div className="stamp-details-container">
        <div className="stamp-header">
          <h1>Stamp Details</h1>
          <span className={`status-badge status-${stamp.stamp_status}`}>
            {stamp.stamp_status.toUpperCase()}
          </span>
        </div>

        {/* Stamp Details Section */}
        <section className="details-section">
          <h2>Stamp Details</h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>Stamp Number</label>
              <p>{stamp.stamp_number}</p>
            </div>
            <div className="detail-item">
              <label>Unique ID</label>
              <p>{stamp.unique_id}</p>
            </div>
            <div className="detail-item">
              <label>Stamp Status</label>
              <p>{stamp.stamp_status}</p>
            </div>
            <div className="detail-item">
              <label>Total Paid Amount</label>
              <p>PKR {stamp.total_paid_amount}</p>
            </div>
          </div>
        </section>

        {/* Deed Details */}
        <section className="details-section">
          <h2>Deed Detail</h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>Stamp Paper Type</label>
              <p>{stamp.stamp_paper_type}</p>
            </div>
            <div className="detail-item">
              <label>Deed Type</label>
              <p>{stamp.deed_type}</p>
            </div>
            <div className="detail-item">
              <label>Challan Amount Paid By</label>
              <p>{stamp.challan_amount_paid_by}</p>
            </div>
            <div className="detail-item">
              <label>Court Fee</label>
              <p>{stamp.court_fee || 'N/A'}</p>
            </div>
          </div>
        </section>

        {/* Challan Information */}
        <section className="details-section">
          <h2>Challan Information</h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>Challan Number</label>
              <p>{stamp.challan_number}</p>
            </div>
            <div className="detail-item">
              <label>Challan Type</label>
              <p>{stamp.challan_type}</p>
            </div>
            <div className="detail-item">
              <label>Branch Code</label>
              <p>{stamp.branch_code}</p>
            </div>
            <div className="detail-item">
              <label>Payment Reference</label>
              <p>{stamp.payment_reference}</p>
            </div>
            <div className="detail-item">
              <label>Payment Date</label>
              <p>{new Date(stamp.payment_date).toLocaleDateString()}</p>
            </div>
            <div className="detail-item">
              <label>Stamp Amount</label>
              <p>PKR {stamp.stamp_amount}</p>
            </div>
            <div className="detail-item">
              <label>Stamp S.No</label>
              <p>{stamp.stamp_sno}</p>
            </div>
            <div className="detail-item">
              <label>Vendor Stamp</label>
              <p>{stamp.vendor_stamp || 'N/A'}</p>
            </div>
          </div>
        </section>

        {/* Location Information */}
        <section className="details-section">
          <h2>Location Information</h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>District</label>
              <p>{stamp.district}</p>
            </div>
            <div className="detail-item">
              <label>Tehsil</label>
              <p>{stamp.tehsil}</p>
            </div>
          </div>
        </section>

        {/* Applicant Information */}
        <section className="details-section">
          <h2>Applicant Information</h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>Name</label>
              <p>{stamp.applicant_name}</p>
            </div>
            <div className="detail-item">
              <label>Contact</label>
              <p>{stamp.applicant_contact}</p>
            </div>
            <div className="detail-item">
              <label>CNIC</label>
              <p>{stamp.applicant_cnic}</p>
            </div>
            <div className="detail-item">
              <label>Email</label>
              <p>{stamp.applicant_email || 'N/A'}</p>
            </div>
          </div>
        </section>

        {/* Information Table 1 */}
        <section className="details-section">
          <h2>Information - Table 1</h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>Type</label>
              <p>{stamp.info1_type}</p>
            </div>
            <div className="detail-item">
              <label>Name / Company Name</label>
              <p>{stamp.info1_name}</p>
            </div>
            <div className="detail-item">
              <label>CNIC / NTN</label>
              <p>{stamp.info1_cnic}</p>
            </div>
            <div className="detail-item">
              <label>Contact #</label>
              <p>{stamp.info1_contact}</p>
            </div>
            <div className="detail-item full-width">
              <label>Use on Form</label>
              <p>{stamp.info1_use_on_form || 'N/A'}</p>
            </div>
          </div>
        </section>

        {/* Information Table 2 */}
        <section className="details-section">
          <h2>Information - Table 2</h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>Type</label>
              <p>{stamp.info2_type}</p>
            </div>
            <div className="detail-item">
              <label>Name / Company Name</label>
              <p>{stamp.info2_name}</p>
            </div>
            <div className="detail-item">
              <label>CNIC / NTN</label>
              <p>{stamp.info2_cnic}</p>
            </div>
            <div className="detail-item">
              <label>Contact #</label>
              <p>{stamp.info2_contact}</p>
            </div>
            <div className="detail-item full-width">
              <label>Use on Form</label>
              <p>{stamp.info2_use_on_form || 'N/A'}</p>
            </div>
          </div>
        </section>

        {/* QR Code Display */}
        {stamp.qr_code && (
          <section className="details-section qr-section">
            <h2>QR Code</h2>
            <div className="qr-container">
              <img src={stamp.qr_code} alt="QR Code" className="qr-code" />
            </div>
          </section>
        )}

        {/* Print Button */}
        <div className="print-actions no-print">
          <button onClick={handlePrint} className="btn btn-primary">
            🖨️ Print Verification
          </button>
        </div>
      </div>
    </div>
  );
}

export default Verify;
