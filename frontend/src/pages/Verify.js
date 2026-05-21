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
           <div class="row g-3 snipcss0-2-2-5" bis_skin_checked="1">
                                                                                                                                    
                                <table class="snipcss0-3-5-6">
                                    <tbody class="snipcss0-4-6-7"><tr class="snipcss0-5-7-8">
                                        <td class="TD snipcss0-6-8-9"><b class="snipcss0-7-9-10">Stamp Number</b></td>
                                        <td class="TD snipcss0-6-8-11">{stamp.stamp_number}</td>
                                        <td class="TD snipcss0-6-8-12"><b class="snipcss0-7-12-13">Stamp Status</b></td>
                                        <td class="TD snipcss0-6-8-14 XXsnipcss_extracted_selector_selectionXX snipcss0-0-0-1 tether-element-attached-top tether-element-attached-center tether-target-attached-top tether-target-attached-center">  <button className="vp-btn-success vp-btn-sm">
                        {stamp.stamp_status.charAt(0).toUpperCase() + stamp.stamp_status.slice(1)}
                      </button></td>
                                    </tr>
                                    <tr class="snipcss0-5-7-16">
                                        <td class="TD snipcss0-6-16-17"><b class="snipcss0-7-17-18">Total Stamp Amount (Rs)</b></td>
                                        <td class="TD snipcss0-6-16-19">{stamp.stamp_amount}</td>
                                        <td class="TD snipcss0-6-16-20"><b class="snipcss0-7-20-21">Total Paid Amount</b></td>
                                                                                <td class="TD snipcss0-6-16-22">{stamp.total_paid_amount}</td>
                                                                                
                                    </tr>

                                </tbody></table>

                                <table class="table table-bordered table-responsive snipcss0-3-5-23" id="deedTable">
                                    <thead class="snipcss0-4-23-24">
                                        <tr class="snipcss0-5-24-25">
                                        </tr>
                                        <tr class="snipcss0-5-24-26">
                                            <th class="snipcss0-6-26-27">Challan Number</th>
                                            <th class="snipcss0-6-26-28">Type</th>
                                            <th class="snipcss0-6-26-29">Branch Code</th>
                                            <th class="snipcss0-6-26-30">Payment Reference</th>
                                            <th class="snipcss0-6-26-31">Payment Date</th>
                                            <th class="snipcss0-6-26-32">Stamp Amount</th>
                                            <th class="snipcss0-6-26-33">Stamp S.No</th>
                                        </tr>
                                       
                                        
                                    </thead>
                                    <tbody class="snipcss0-4-23-34">
                                                                                    <tr class="snipcss0-5-34-35">
                                                <td class="snipcss0-6-35-36">{stamp.challan_number}</td>
                                                <td class="snipcss0-6-35-37">
                                                                                                            <button className="vp-btn-success vp-btn-sm vp-btn-block">
                        {stamp.challan_type}
                      </button>
                                                                                                    </td>
                                                <td class="snipcss0-6-35-39">{stamp.branch_code}</td>
                                                <td class="snipcss0-6-35-40">{stamp.payment_reference}</td>
                                                <td class="snipcss0-6-35-41">
                                                                                                            {stamp.payment_date}
                                                                                                    </td>
                                                <td class="snipcss0-6-35-42">{stamp.stamp_amount}</td>
                                                <td class="snipcss0-6-35-43">{stamp.stamp_sno}{stamp.vendor_stamp ? <><br /><small>Vendor Stamp</small></> : null}</td>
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
            <div class="row g-3 snipcss0-2-2-47" bis_skin_checked="1">
                                <table class="snipcss0-3-47-48">
                                    <tbody class="snipcss0-4-48-49"><tr class="snipcss0-5-49-50">
                                        <td class="TD snipcss0-6-50-51"><b class="snipcss0-7-51-52">Stamp Paper Type</b></td>
                                        <td class="TD snipcss0-6-50-53">
                                                                                            {stamp.stamp_paper_type}
                                                                                    </td>

                                        <td class="TD snipcss0-6-50-54"><b class="snipcss0-7-54-55">Deed Type</b></td>
                                        <td class="TD snipcss0-6-50-56">{stamp.deed_type || ''}</td>
                                    </tr>
                                    <tr class="snipcss0-5-49-57">
                                        <td class="TD snipcss0-6-57-58"><b class="snipcss0-7-58-59">Challan Amount Paid By</b></td>
                                        <td class="TD snipcss0-6-57-60">{stamp.challan_amount_paid_by}</td>
                                        <td class="TD snipcss0-6-57-61"><b class="snipcss0-7-61-62"></b></td>
                                        <td class="TD snipcss0-6-57-63"></td>
                                    </tr>
                                </tbody></table>
                            </div>

            <hr className="vp-hr" />

            {/* Challan Information */}
            <h5 className="vp-section-heading">
              <i className="bx bx-file" style={{ marginTop: '-5px' }} />
              Challan Information
            </h5>
            <div class="row g-3 snipcss0-2-2-67" bis_skin_checked="1">
                                <table class="snipcss0-3-67-68">
                                    <tbody class="snipcss0-4-68-69">
                                      <tr class="snipcss0-5-69-70">
                                        <td class="TD snipcss0-6-70-71"><b class="snipcss0-7-71-72">District</b></td>
                                        <td class="TD snipcss0-6-70-73">{stamp.district}</td>
                                        <td class="TD snipcss0-6-70-74"><b class="snipcss0-7-74-75">Tehsil</b></td>
                                        <td class="TD snipcss0-6-70-76">{stamp.tehsil}</td>
                                    </tr>
                                </tbody></table>
                            </div>

            <hr className="vp-hr" />

            {/* Applicant Information */}
            <h5 className="vp-section-heading">
              <i className="fa fa-user" style={{ marginTop: '-5px' }} />
              Applicant Information
            </h5>
            {/* <div className="vp-info-table-wrap">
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
            </div> */}
            <div class="row g-3 snipcss0-2-2-80" bis_skin_checked="1">
                                <table class="snipcss0-3-80-81">
                                    <tbody class="snipcss0-4-81-82"><tr class="snipcss0-5-82-83">
                                        <td class="TD snipcss0-6-83-84"><b class="snipcss0-7-84-85">Name</b></td>
                                        <td class="TD snipcss0-6-83-86">
                                            {stamp.applicant_name}
                                        </td>

                                        <td class="TD snipcss0-6-83-87"><b class="snipcss0-7-87-88">CNIC</b></td>
                                        <td class="TD snipcss0-6-83-89">{stamp.applicant_cnic}</td>
                                    </tr>
                                    <tr class="snipcss0-5-82-90">
                                        <td class="TD snipcss0-6-90-91"><b class="snipcss0-7-91-92">Contact</b></td>
                                        <td class="TD snipcss0-6-90-93">
                                            {stamp.applicant_contact}
                                        </td>

                                        <td class="TD snipcss0-6-90-94"><b class="snipcss0-7-94-95">Email</b></td>
                                        <td class="TD snipcss0-6-90-96">{stamp.applicant_email || ''}</td>
                                    </tr>
                                </tbody></table>
                            </div>

            <hr className="vp-hr" />

            {/* Information rows */}
            {infoRows.map((row, idx) => (
              <div key={idx}>
                {/* <div className="vp-info-row-wrap">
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
                </div> */}
                <div class="row my-3 snipcss0-2-2-121" bis_skin_checked="1">
                                 <div className="vp-info-row-heading">
                    <h5 className="vp-section-heading">
                      <i className="bx bx-user-check"  style={{ marginTop: '-5px' }}/>
                      Information
                    </h5>
                  </div>
                                <div class="row snipcss0-3-121-125" bis_skin_checked="1">
                                    <div class="col-md-12 snipcss0-4-125-126" bis_skin_checked="1">
                                        <div class="card snipcss0-5-126-127" bis_skin_checked="1">
                                            <table class="table table-bordered snipcss0-6-127-128">
                                                <thead class="snipcss0-7-105-106">
                                                    <tr class="snipcss0-8-106-107">
                                                        <th class="snipcss0-9-107-108">TYPE</th>
                                                        <th class="snipcss0-9-107-109">NAME / COMPANY NAME</th>
                                                        <th class="snipcss0-9-107-110">CNIC / NTN</th>
                                                        <th class="snipcss0-9-107-111">Contact #</th>
                                                        <th class="snipcss0-9-107-112">Use On Form</th>
                                                    </tr>
                                                </thead>
                                                <tbody class="table-border-bottom-0 TableFirstParty snipcss0-7-128-136">
                                                                                                                                                                                                                                                                                    <tr class="snipcss0-8-136-137">
                                                                <td class="snipcss0-9-137-138">{row.type}</td>
                                                                <td class="snipcss0-9-137-139">{row.name}</td>
                                                                <td class="snipcss0-9-137-140">{row.cnic}</td>
                                                                <td class="snipcss0-9-137-141">{row.contact}</td>
                                                                <td class="snipcss0-9-137-142">{row.use_on_form}</td>

                                                                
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
