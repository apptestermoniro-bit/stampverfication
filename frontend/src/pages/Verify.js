import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { stampsAPI } from '../services/api';
import PrintIcon from '@mui/icons-material/Print';
import HandshakeIcon from '@mui/icons-material/Handshake';
import DescriptionIcon from '@mui/icons-material/Description';
import PersonIcon from '@mui/icons-material/Person';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import SearchIcon from '@mui/icons-material/Search';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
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
    if (uid) fetchStampData(uid);
  }, [uid]);

  const fetchStampData = async (stampUid) => {
    try {
      setLoading(true);
      const response = await stampsAPI.verify(stampUid);
      setStamp(response.data.stamp);
    } catch {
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
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast.error('Camera not supported on this device.');
        return;
      }

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      streamRef.current = stream;
      setShowQRScanner(true); // video element renders after this
    } catch (error) {
      if (error?.name === 'NotAllowedError') {
        toast.error('Camera permission denied. Please allow camera access.');
      } else if (error?.name === 'NotFoundError') {
        toast.error('No camera found on this device.');
      } else if (error?.name === 'NotReadableError') {
        toast.error('Camera is already in use by another app.');
      } else {
        toast.error('Unable to access camera.');
      }
    }
  };

  // Attach stream to video element after scanner view mounts
  useEffect(() => {
    if (showQRScanner && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [showQRScanner]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      setShowQRScanner(false);
    }
  };

  // Collect dynamic info rows
  const getInfoRows = (stampData) => {
    const rows = [];
    let i = 1;
    while (stampData[`info${i}_name`] !== undefined) {
      rows.push({
        type: stampData[`info${i}_type`] || '—',
        name: stampData[`info${i}_name`] || '—',
        cnic: stampData[`info${i}_cnic`] || '—',
        contact: stampData[`info${i}_contact`] || '—',
        use_on_form: stampData[`info${i}_use_on_form`] || '—',
      });
      i++;
    }
    return rows;
  };

  // ── Search / landing ──
  if (!stamp && !showQRScanner) {
    return (
      <div className="vp-page">
        <div className="vp-search-wrap">
          <div className="vp-search-card">
            <div className="vp-search-logo">
              <PrintIcon style={{ fontSize: 28, color: '#27ae60' }} />
              <span>Stamp Verification System</span>
            </div>
            <p className="vp-search-sub">Enter a Stamp ID or scan a QR code to verify</p>
            <form onSubmit={handleManualSearch} className="vp-search-form">
              <div className="vp-search-input-wrap">
                <SearchIcon className="vp-search-icon" />
                <input
                  type="text"
                  placeholder="Enter Stamp ID (e.g. KP-PSW-XXXXXXXXX)"
                  value={manualUid}
                  onChange={(e) => setManualUid(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="vp-btn vp-btn-primary" disabled={loading}>
                {loading ? 'Searching...' : 'Verify Stamp'}
              </button>
            </form>
            <div className="vp-divider"><span>OR</span></div>
            <button onClick={startCamera} className="vp-btn vp-btn-outline">
              <QrCodeScannerIcon fontSize="small" /> Scan QR Code
            </button>
          </div>
        </div>
        <footer className="vp-footer">© 2026 _ Powered by KPITB</footer>
      </div>
    );
  }

  if (showQRScanner) {
    return (
      <div className="vp-page">
        <div className="vp-search-wrap">
          <div className="vp-search-card">
            <h3 style={{ marginTop: 0 }}>Point Camera at QR Code</h3>
            <video ref={videoRef} autoPlay playsInline className="vp-video" />
            <button onClick={stopCamera} className="vp-btn vp-btn-danger">Close Camera</button>
          </div>
        </div>
        <footer className="vp-footer">© 2026 _ Powered by KPITB</footer>
      </div>
    );
  }

  // ── Stamp detail view ──
  const infoRows = getInfoRows(stamp);
  const infoTable1 = infoRows.slice(0, Math.ceil(infoRows.length / 2));
  const infoTable2 = infoRows.slice(Math.ceil(infoRows.length / 2));

  const renderInfoTable = (rows) => (
    <table className="vp-table">
      <thead>
        <tr>
          <th>TYPE</th>
          <th>NAME / COMPANY NAME</th>
          <th>CNIC / NTN</th>
          <th>CONTACT #</th>
          <th>USE ON FORM</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            <td>{r.type}</td>
            <td>{r.name}</td>
            <td>{r.cnic}</td>
            <td>{r.contact}</td>
            <td>{r.use_on_form}</td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr><td colSpan={5} className="vp-empty">No data</td></tr>
        )}
      </tbody>
    </table>
  );

  return (
    <div className="vp-page vp-page-result">
      <div className="vp-result-wrap">
        <div className="vp-card">

          {/* ── Stamp Details ── */}
          <div className="vp-section">
            <div className="vp-section-title">
              <PrintIcon className="vp-sec-icon" />
              Stamp Details
            </div>

            {/* Row 1: Stamp Number + Stamp Status */}
            <div className="vp-inline-row">
              <div className="vp-inline-field">
                <span className="vp-label">Stamp Number</span>
                <span className="vp-value">{stamp.stamp_number}</span>
              </div>
              <div className="vp-inline-field">
                <span className="vp-label">Stamp Status</span>
                <span className={`vp-status-badge vp-status-${stamp.stamp_status}`}>
                  {stamp.stamp_status}
                </span>
              </div>
            </div>

            {/* Row 2: Total Stamp Amount + Total Paid Amount */}
            <div className="vp-inline-row">
              <div className="vp-inline-field">
                <span className="vp-label">Total Stamp Amount (Rs)</span>
                <span className="vp-value">{stamp.stamp_amount}</span>
              </div>
              <div className="vp-inline-field">
                <span className="vp-label">Total Paid Amount</span>
                <span className="vp-value">{stamp.total_paid_amount}</span>
              </div>
            </div>

            {/* Challan table */}
            <div className="vp-table-wrap">
              <table className="vp-table">
                <thead>
                  <tr>
                    <th>CHALLAN NUMBER</th>
                    <th>TYPE</th>
                    <th>BRANCH CODE</th>
                    <th>PAYMENT REFERENCE</th>
                    <th>PAYMENT DATE</th>
                    <th>STAMP AMOUNT</th>
                    <th>STAMP S.NO</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{stamp.challan_number}</td>
                    <td><span className="vp-type-badge">{stamp.challan_type}</span></td>
                    <td>{stamp.branch_code}</td>
                    <td>{stamp.payment_reference}</td>
                    <td>{stamp.payment_date}</td>
                    <td>{stamp.stamp_amount}</td>
                    <td>
                      {stamp.stamp_sno}
                      {stamp.vendor_stamp && <><br /><span className="vp-sub">Vendor Stamp</span></>}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Deed Detail ── */}
          <div className="vp-section">
            <div className="vp-section-title">
              <HandshakeIcon className="vp-sec-icon" />
              Deed Detail
            </div>
            <div className="vp-inline-row">
              <div className="vp-inline-field">
                <span className="vp-label">Stamp Paper Type</span>
                <span className="vp-value">{stamp.stamp_paper_type}</span>
              </div>
              <div className="vp-inline-field">
                <span className="vp-label">Deed Type</span>
                <span className="vp-value">{stamp.deed_type || '—'}</span>
              </div>
            </div>
            <div className="vp-inline-row">
              <div className="vp-inline-field">
                <span className="vp-label">Challan Amount Paid By</span>
                <span className="vp-value">{stamp.challan_amount_paid_by}</span>
              </div>
              <div className="vp-inline-field">
                <span className="vp-label">Court Fee</span>
                <span className="vp-value">{stamp.court_fee || '—'}</span>
              </div>
            </div>
          </div>

          {/* ── Challan Information ── */}
          <div className="vp-section">
            <div className="vp-section-title">
              <DescriptionIcon className="vp-sec-icon" />
              Challan Information
            </div>
            <div className="vp-inline-row">
              <div className="vp-inline-field">
                <span className="vp-label">District</span>
                <span className="vp-value">{stamp.district}</span>
              </div>
              <div className="vp-inline-field">
                <span className="vp-label">Tehsil</span>
                <span className="vp-value">{stamp.tehsil}</span>
              </div>
            </div>
          </div>

          {/* ── Applicant Information ── */}
          <div className="vp-section">
            <div className="vp-section-title">
              <PersonIcon className="vp-sec-icon" />
              Applicant Information
            </div>
            <div className="vp-inline-row">
              <div className="vp-inline-field">
                <span className="vp-label">Name</span>
                <span className="vp-value">{stamp.applicant_name}</span>
              </div>
              <div className="vp-inline-field">
                <span className="vp-label">CNIC</span>
                <span className="vp-value">{stamp.applicant_cnic}</span>
              </div>
            </div>
            <div className="vp-inline-row">
              <div className="vp-inline-field">
                <span className="vp-label">Contact</span>
                <span className="vp-value">{stamp.applicant_contact}</span>
              </div>
              <div className="vp-inline-field">
                <span className="vp-label">Email</span>
                <span className="vp-value">{stamp.applicant_email || '—'}</span>
              </div>
            </div>
          </div>

          {/* ── Information Table 1 ── */}
          {infoTable1.length > 0 && (
            <div className="vp-section">
              <div className="vp-section-title">
                <HowToRegIcon className="vp-sec-icon" />
                A Information
              </div>
              <div className="vp-table-wrap">{renderInfoTable(infoTable1)}</div>
            </div>
          )}

          {/* ── Information Table 2 ── */}
          {/* {infoTable2.length > 0 && (
            <div className="vp-section">
              <div className="vp-section-title">
                <HowToRegIcon className="vp-sec-icon" />
                B Information
              </div>
              <div className="vp-table-wrap">{renderInfoTable(infoTable2)}</div>
            </div>
          )} */}

          {/* ── Actions ── */}
          <div className="vp-actions no-print">
            <button onClick={() => setStamp(null)} className="vp-btn vp-btn-primary">
              HOME
            </button>
          </div>

        </div>
      </div>
      <footer className="vp-footer">© 2026 _ Powered by KPITB</footer>
    </div>
  );
}

export default Verify;
