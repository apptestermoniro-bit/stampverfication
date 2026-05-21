import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { stampsAPI } from '../services/api';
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

  useEffect(() => { if (uid) fetchStampData(uid); }, [uid]);

  useEffect(() => {
    if (showQRScanner && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [showQRScanner]);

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
    if (manualUid.trim()) { fetchStampData(manualUid.trim()); setManualUid(''); }
  };

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast.error('Camera not supported on this device.'); return;
      }
      let stream;
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); }
      catch { stream = await navigator.mediaDevices.getUserMedia({ video: true }); }
      streamRef.current = stream;
      setShowQRScanner(true);
    } catch (error) {
      if (error?.name === 'NotAllowedError') toast.error('Camera permission denied. Please allow camera access.');
      else if (error?.name === 'NotFoundError') toast.error('No camera found on this device.');
      else toast.error('Unable to access camera.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      setShowQRScanner(false);
    }
  };

  const getInfoRows = (stampData) => {
    if (stampData.info_rows) {
      try {
        const parsed = typeof stampData.info_rows === 'string'
          ? JSON.parse(stampData.info_rows)
          : stampData.info_rows;
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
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

  const Footer = () => (
    <footer className="vp-footer">
      ©2026 , Powered by{' '}
      <a href="#" target="_blank" rel="noreferrer">KPITB</a>
    </footer>
  );

  // ── Search / landing ──
  if (!stamp && !showQRScanner) {
    return (
      <div className="vp-page">
        <div className="vp-search-wrap">
          <div className="vp-search-card">
            <div className="vp-search-logo">
              <i className="fa fa-print" style={{ color: 'rgb(81,99,119)', fontSize: '1.15rem' }} />
              Stamp Verification System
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
        <Footer />
      </div>
    );
  }

  if (showQRScanner) {
    return (
      <div className="vp-page">
        <div className="vp-search-wrap">
          <div className="vp-search-card">
            <h3 style={{ marginTop: 0, color: 'rgb(81,99,119)', fontFamily: 'Rubik, serif' }}>
              Point Camera at QR Code
            </h3>
            <video ref={videoRef} autoPlay playsInline className="vp-video" />
            <button onClick={stopCamera} className="vp-btn vp-btn-danger">Close Camera</button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const infoRows = getInfoRows(stamp);

  return (
    <div className="vp-page vp-page-result">
      <div className="vp-result-wrap">
        <div className="vp-card">
          <div className="vp-card-body">

            {/* Stamp Details */}
            <h5 className="vp-section-heading">
              <i className="fa fa-print" style={{ marginTop: '-5px' }} />
              Stamp Details
            </h5>
            <div className="vp-info-table-wrap">
              <table className="vp-info-table">
                <tbody>
                  <tr>
                    <td className="vp-td"><b>Stamp Number</b></td>
                    <td className="vp-td">{stamp.stamp_number}</td>
                    <td className="vp-td"><b>Stamp Status</b></td>
                    <td className="vp-td">
                      <button className="vp-btn-success vp-btn-sm">
                        {stamp.stamp_status.charAt(0).toUpperCase() + stamp.stamp_status.slice(1)}
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="vp-td"><b>Total Stamp Amount (Rs)</b></td>
                    <td className="vp-td">{stamp.stamp_amount}</td>
                    <td className="vp-td"><b>Total Paid Amount</b></td>
                    <td className="vp-td">{stamp.total_paid_amount}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="vp-table-scroll">
              <table className="vp-challan-table">
                <thead>
                  <tr className="vp-thead-spacer" />
                  <tr>
                    <th>Challan Number</th>
                    <th>Type</th>
                    <th>Branch Code</th>
                    <th>Payment Reference</th>
                    <th>Payment Date</th>
                    <th>Stamp Amount</th>
                    <th>Stamp S.No</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{stamp.challan_number}</td>
                    <td>
                      <button className="vp-btn-success vp-btn-sm vp-btn-block">
                        {stamp.challan_type}
                      </button>
                    </td>
                    <td>{stamp.branch_code}</td>
                    <td>{stamp.payment_reference}</td>
                    <td>{stamp.payment_date}</td>
                    <td>{stamp.stamp_amount}</td>
                    <td>{stamp.stamp_sno}{stamp.vendor_stamp ? <><br /><small>Vendor Stamp</small></> : null}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <hr className="vp-hr" />

            {/* Deed Detail */}
            <h5 className="vp-section-heading">
              <i className="fa fa-handshake" style={{ marginTop: '-5px' }} />
              Deed Detail
            </h5>
            <div className="vp-info-table-wrap">
              <table className="vp-info-table">
                <tbody>
                  <tr>
                    <td className="vp-td"><b>Stamp Paper Type</b></td>
                    <td className="vp-td">{stamp.stamp_paper_type}</td>
                    <td className="vp-td"><b>Deed Type</b></td>
                    <td className="vp-td">{stamp.deed_type || ''}</td>
                  </tr>
                  <tr>
                    <td className="vp-td"><b>Challan Amount Paid By</b></td>
                    <td className="vp-td">{stamp.challan_amount_paid_by}</td>
                    <td className="vp-td"></td>
                    <td className="vp-td"></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <hr className="vp-hr" />

            {/* Challan Information */}
            <h5 className="vp-section-heading">
              <i className="bx bx-file" style={{ marginTop: '-5px' }} />
              Challan Information
            </h5>
            <div className="vp-info-table-wrap">
              <table className="vp-info-table">
                <tbody>
                  <tr>
                    <td className="vp-td"><b>District</b></td>
                    <td className="vp-td">{stamp.district}</td>
                    <td className="vp-td"><b>Tehsil</b></td>
                    <td className="vp-td">{stamp.tehsil}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <hr className="vp-hr" />

            {/* Applicant Information */}
            <h5 className="vp-section-heading">
              <i className="fa fa-user" style={{ marginTop: '-5px' }} />
              Applicant Information
            </h5>
            <div className="vp-info-table-wrap">
              <table className="vp-info-table">
                <tbody>
                  <tr>
                    <td className="vp-td"><b>Name</b></td>
                    <td className="vp-td">{stamp.applicant_name}</td>
                    <td className="vp-td"><b>CNIC</b></td>
                    <td className="vp-td">{stamp.applicant_cnic}</td>
                  </tr>
                  <tr>
                    <td className="vp-td"><b>Contact</b></td>
                    <td className="vp-td">{stamp.applicant_contact}</td>
                    <td className="vp-td"><b>Email</b></td>
                    <td className="vp-td">{stamp.applicant_email || ''}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <hr className="vp-hr" />

            {/* Information rows */}
            {infoRows.map((row, idx) => (
              <div key={idx}>
                <div className="vp-info-row-wrap">
                  <div className="vp-info-row-heading">
                    <h5 className="vp-section-heading">
                      <i className="bx bx-user-check" />
                      Information
                    </h5>
                  </div>
                  <div className="vp-info-row-table">
                    <div className="vp-info-card">
                      <div className="vp-table-scroll">
                        <table className="vp-challan-table">
                          <thead>
                            <tr>
                              <th>TYPE</th>
                              <th>NAME / COMPANY NAME</th>
                              <th>CNIC / NTN</th>
                              <th>Contact #</th>
                              <th>Use On Form</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td>{row.type}</td>
                              <td>{row.name}</td>
                              <td>{row.cnic}</td>
                              <td>{row.contact}</td>
                              <td>{row.use_on_form}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
                {idx < infoRows.length - 1 && <hr className="vp-hr" />}
              </div>
            ))}

            {/* HOME */}
            <div className="vp-home-wrap no-print">
              <button onClick={() => setStamp(null)} className="vp-btn-success">
                HOME
              </button>
            </div>

          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Verify;
