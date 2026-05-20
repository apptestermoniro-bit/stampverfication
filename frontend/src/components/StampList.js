import React from 'react';
import './StampList.css';

function StampList({ stamps, onEdit, onDelete }) {
  if (stamps.length === 0) {
    return <div className="no-data">No stamps found</div>;
  }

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
                  Edit
                </button>
                <button
                  onClick={() => onDelete(stamp.id)}
                  className="btn btn-sm btn-danger"
                  title="Delete"
                >
                  Delete
                </button>
                {stamp.qr_code && (
                  <a
                    href={stamp.qr_code}
                    download={`qr-${stamp.unique_id}.png`}
                    className="btn btn-sm btn-secondary"
                    title="Download QR"
                  >
                    QR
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
