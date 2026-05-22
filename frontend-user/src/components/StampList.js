import React from 'react';
import ShareIcon from '@mui/icons-material/Share';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import { toast } from 'react-toastify';
import './StampList.css';

const VERIFY_URL = process.env.REACT_APP_VERIFY_URL || 'http://localhost:3000';

function StampList({ stamps, onEdit, onDelete }) {
  if (stamps.length === 0) {
    return <div className="no-data">No stamps found</div>;
  }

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

  return (
    <div className="stamp-list-container">
      <table className="stamp-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Stamp Number</th>
            <th>Unique ID</th>
            <th>Applicant Name</th>
            <th>CNIC</th>
            <th>Stamp Amount</th>
            <th>Status</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {stamps.map((stamp) => (
            <tr key={stamp.id}>
              <td className="text-small">{stamp.id}</td>
              <td>{stamp.stamp_number}</td>
              <td className="text-small">{stamp.unique_id}</td>
              <td>{stamp.applicant_name}</td>
              <td>{stamp.applicant_cnic}</td>
              <td>PKR {stamp.stamp_amount}</td>
              <td>
                <span className={`badge badge-${stamp.stamp_status}`}>{stamp.stamp_status}</span>
              </td>
              <td className="text-small">{new Date(stamp.created_at).toLocaleDateString()}</td>
              <td>
                <button
                  onClick={() => onEdit(stamp)}
                  className="btn btn-sm btn-info"
                  title="Edit"
                >
                  <EditIcon fontSize="small" /> Edit
                </button>
                <button
                  onClick={() => onDelete(stamp.id)}
                  className="btn btn-sm btn-danger"
                  title="Delete"
                >
                  <DeleteIcon fontSize="small" /> Delete
                </button>
                <button
                  onClick={() => handleShare(stamp)}
                  className="btn btn-sm btn-share"
                  title="Copy verification link"
                >
                  <ShareIcon fontSize="small" /> Share
                </button>
                {stamp.qr_code && (
                  <a
                    href={stamp.qr_code}
                    download={`qr-${stamp.unique_id}.png`}
                    className="btn btn-sm btn-secondary"
                    title="Download QR"
                  >
                    <QrCode2Icon fontSize="small" /> QR
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StampList;
