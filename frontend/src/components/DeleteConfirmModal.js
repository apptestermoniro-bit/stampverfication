import React from 'react';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CloseIcon from '@mui/icons-material/Close';
import './DeleteConfirmModal.css';

function DeleteConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Confirm Deletion",
  message = "Are you sure you want to delete this item?",
  itemName = "",
  itemCount = 1,
  type = "stamp" // stamp, admin, or custom
}) {
  if (!isOpen) return null;

  const getWarningMessage = () => {
    if (type === 'admin') {
      return "This action will permanently remove the admin user from the system. They will lose all access immediately.";
    } else if (itemCount > 1) {
      return `This will permanently delete ${itemCount} ${type}s. This action cannot be undone.`;
    } else {
      return `This will permanently delete this ${type}. This action cannot be undone.`;
    }
  };

  return (
    <div className="delete-modal-overlay" onClick={onClose}>
      <div className="delete-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="delete-modal-close" onClick={onClose}>
          <CloseIcon />
        </button>

        <div className="delete-modal-icon">
          <WarningAmberIcon />
        </div>

        <h2 className="delete-modal-title">{title}</h2>
        
        {itemName && (
          <div className="delete-modal-item-name">
            {itemName}
          </div>
        )}

        <p className="delete-modal-message">{message}</p>
        
        <div className="delete-modal-warning">
          <WarningAmberIcon fontSize="small" />
          <span>{getWarningMessage()}</span>
        </div>

        <div className="delete-modal-actions">
          <button 
            className="btn-cancel" 
            onClick={onClose}
          >
            Cancel
          </button>
          <button 
            className="btn-delete" 
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            Yes, Delete {itemCount > 1 ? `(${itemCount})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmModal;
