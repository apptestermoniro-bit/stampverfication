import React, { useState } from 'react';
import ShareIcon from '@mui/icons-material/Share';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { toast } from 'react-toastify';
import './StampList.css';

const VERIFY_URL = process.env.REACT_APP_VERIFY_URL || 'http://localhost:3000';

function StampList({ stamps, onEdit, onDelete, onMultiDelete, pagination, onPageChange }) {
  const [selectedStamps, setSelectedStamps] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isSuperAdmin = user.role === 'superadmin';

  if (stamps.length === 0) {
    return <div className="no-data">No stamps found</div>;
  }

  const handleCopyUniqueId = (uniqueId) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(uniqueId).then(() => {
        setCopiedId(uniqueId);
        toast.success('Unique ID copied to clipboard');
        setTimeout(() => setCopiedId(null), 2000); // Reset after 2 seconds
      });
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = uniqueId;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('Unique ID copied to clipboard');
      setCopiedId(uniqueId);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleShare = (stamp) => {
    const link = `${VERIFY_URL}/verify?uid=${stamp.unique_id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link).then(() => {
        toast.success('Verification link copied to clipboard');
      });
    } else {
      window.prompt('Copy this verification link:', link);
    }
  };

  const handleDownloadQR = async (stamp) => {
    try {
      const API_URL = process.env.REACT_APP_API_URL.replace('/api', '');
      const response = await fetch(`${API_URL}/api/stamps/qr/${stamp.unique_id}`);
      const data = await response.json();
      
      if (data.qr_code) {
        // Create download link
        const link = document.createElement('a');
        link.href = data.qr_code;
        link.download = `qr-${stamp.unique_id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('QR Code downloaded');
      }
    } catch (error) {
      toast.error('Failed to download QR code');
    }
  };

  const handleSelectAll = () => {
    if (selectedStamps.length === stamps.length) {
      setSelectedStamps([]);
    } else {
      setSelectedStamps(stamps.map(s => s.id));
    }
  };

  const handleSelectStamp = (id) => {
    if (selectedStamps.includes(id)) {
      setSelectedStamps(selectedStamps.filter(sid => sid !== id));
    } else {
      setSelectedStamps([...selectedStamps, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedStamps.length === 0) {
      toast.warning('Please select stamps to delete');
      return;
    }
    if (!window.confirm(`Delete ${selectedStamps.length} selected stamp(s)?`)) return;
    
    if (onMultiDelete) {
      await onMultiDelete(selectedStamps);
      setSelectedStamps([]);
    }
  };

  return (
    <div className="stamp-list-wrapper">
      {/* Multi-delete toolbar */}
      {isSuperAdmin && selectedStamps.length > 0 && (
        <div className="multi-select-toolbar">
          <span className="selected-count">{selectedStamps.length} selected</span>
          <button onClick={handleBulkDelete} className="btn btn-danger-outline">
            <DeleteSweepIcon fontSize="small" /> Delete Selected
          </button>
          <button onClick={() => setSelectedStamps([])} className="btn btn-text">
            Clear Selection
          </button>
        </div>
      )}

      <div className="stamp-list-container">
        <table className="stamp-table">
          <thead>
            <tr>
              {isSuperAdmin && (
                <th className="checkbox-col">
                  <button onClick={handleSelectAll} className="checkbox-btn" title="Select all">
                    {selectedStamps.length === stamps.length ? 
                      <CheckBoxIcon fontSize="small" /> : 
                      <CheckBoxOutlineBlankIcon fontSize="small" />
                    }
                  </button>
                </th>
              )}
              <th>#</th>
              <th>Stamp Number</th>
              <th>Unique ID</th>
              <th>Applicant Name</th>
              <th>CNIC</th>
              <th>Stamp Amount</th>
              <th>Status</th>
              <th>Date</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {stamps.map((stamp, index) => (
              <tr key={stamp.id} className={selectedStamps.includes(stamp.id) ? 'selected-row' : ''}>
                {isSuperAdmin && (
                  <td className="checkbox-col">
                    <button 
                      onClick={() => handleSelectStamp(stamp.id)} 
                      className="checkbox-btn"
                      title="Select this stamp"
                    >
                      {selectedStamps.includes(stamp.id) ? 
                        <CheckBoxIcon fontSize="small" color="primary" /> : 
                        <CheckBoxOutlineBlankIcon fontSize="small" />
                      }
                    </button>
                  </td>
                )}
                <td className="text-small">{pagination ? (pagination.page - 1) * pagination.limit + index + 1 : index + 1}</td>
                <td><strong>{stamp.stamp_number}</strong></td>
                <td className="unique-id-cell">
                  <span className="mono">{stamp.unique_id}</span>
                  <button
                    className="copy-id-btn"
                    onClick={() => handleCopyUniqueId(stamp.unique_id)}
                    title="Copy Unique ID"
                  >
                    {copiedId === stamp.unique_id ? (
                      <CheckCircleIcon fontSize="small" className="copied-icon" />
                    ) : (
                      <ContentCopyIcon fontSize="small" />
                    )}
                  </button>
                </td>
                <td>{stamp.applicant_name}</td>
                <td className="text-small">{stamp.applicant_cnic}</td>
                <td className="amount-col">PKR {stamp.stamp_amount}</td>
                <td>
                  <span className={`badge badge-${stamp.stamp_status}`}>{stamp.stamp_status}</span>
                </td>
                <td className="text-small">{new Date(stamp.created_at).toLocaleDateString()}</td>
                <td className="actions-col">
                  <div className="action-buttons">
                    {isSuperAdmin && (
                      <>
                        <button
                          onClick={() => onEdit(stamp)}
                          className="action-btn action-btn-edit"
                          title="Edit stamp"
                        >
                          <EditIcon fontSize="small" />
                        </button>
                        <button
                          onClick={() => onDelete(stamp.id, stamp.stamp_number)}
                          className="action-btn action-btn-delete"
                          title="Delete stamp"
                        >
                          <DeleteIcon fontSize="small" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleShare(stamp)}
                      className="action-btn action-btn-share"
                      title="Copy verification link"
                    >
                      <ShareIcon fontSize="small" />
                    </button>
                    {stamp.qr_code && (
                      <button
                        onClick={() => handleDownloadQR(stamp)}
                        className="action-btn action-btn-download"
                        title="Download QR code"
                      >
                        <QrCode2Icon fontSize="small" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="pagination-container">
          <div className="pagination-info">
            Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} stamps
          </div>
          <div className="pagination-controls">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="pagination-btn"
              title="Previous page"
            >
              <NavigateBeforeIcon fontSize="small" />
            </button>
            
            {[...Array(pagination.totalPages)].map((_, i) => {
              const pageNum = i + 1;
              // Show first 2, last 2, and pages around current
              if (
                pageNum === 1 ||
                pageNum === pagination.totalPages ||
                (pageNum >= pagination.page - 1 && pageNum <= pagination.page + 1)
              ) {
                return (
                  <button
                    key={pageNum}
                    onClick={() => onPageChange(pageNum)}
                    className={`pagination-btn ${pageNum === pagination.page ? 'active' : ''}`}
                  >
                    {pageNum}
                  </button>
                );
              } else if (
                pageNum === pagination.page - 2 ||
                pageNum === pagination.page + 2
              ) {
                return <span key={pageNum} className="pagination-ellipsis">...</span>;
              }
              return null;
            })}
            
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
              className="pagination-btn"
              title="Next page"
            >
              <NavigateNextIcon fontSize="small" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StampList;
