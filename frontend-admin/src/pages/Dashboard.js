import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { stampsAPI } from '../services/api';
import StampForm from '../components/StampForm';
import StampList from '../components/StampList';
import ChangePasswordModal from '../components/ChangePasswordModal';
import ManageAdminsModal from '../components/ManageAdminsModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import './Dashboard.css';

// MUI Icons
import SearchIcon from '@mui/icons-material/Search';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import LockResetIcon from '@mui/icons-material/LockReset';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LogoutIcon from '@mui/icons-material/Logout';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

function Dashboard() {
  const [stamps, setStamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingStamp, setEditingStamp] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showManageAdmins, setShowManageAdmins] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    type: 'single', // 'single' or 'multi'
    stampId: null,
    stampIds: [],
    stampName: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => { fetchStamps(); }, [pagination.page, fetchStamps]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchStamps = useCallback(async (search = searchTerm) => {
    try {
      setLoading(true);
      const response = await stampsAPI.getAll(search, pagination.page, pagination.limit);
      setStamps(response.data.stamps);
      setPagination(prev => ({
        ...prev,
        total: response.data.pagination.total,
        totalPages: response.data.pagination.totalPages
      }));
    } catch {
      toast.error('Error fetching stamps');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, pagination.page, pagination.limit]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to page 1 on search
    fetchStamps(value);
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleEdit = (stamp) => { setEditingStamp(stamp); setShowForm(true); };
  
  const handleDelete = (id, stampName = '') => {
    setDeleteModal({
      isOpen: true,
      type: 'single',
      stampId: id,
      stampIds: [],
      stampName: stampName
    });
  };

  const confirmDelete = async () => {
    try {
      await stampsAPI.delete(deleteModal.stampId);
      toast.success('Stamp deleted successfully');
      fetchStamps(searchTerm);
    } catch { 
      toast.error('Error deleting stamp'); 
    }
  };

  const handleMultiDelete = (ids) => {
    setDeleteModal({
      isOpen: true,
      type: 'multi',
      stampId: null,
      stampIds: ids,
      stampName: ''
    });
  };

  const confirmMultiDelete = async () => {
    try {
      const deletePromises = deleteModal.stampIds.map(id => stampsAPI.delete(id));
      await Promise.all(deletePromises);
      toast.success(`Successfully deleted ${deleteModal.stampIds.length} stamp(s)`);
      fetchStamps(searchTerm);
    } catch (error) {
      toast.error('Error deleting stamps');
    }
  };
  
  const handleFormClose = () => { 
    setShowForm(false); 
    setEditingStamp(null); 
    fetchStamps(searchTerm); 
  };

  const handleBulkImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setLoading(true);
      const response = await stampsAPI.bulkImport(file);
      toast.success(`Imported ${response.data.imported} stamps`);
      if (response.data.errors.length > 0) toast.warning(`${response.data.errors.length} rows had errors`);
      setShowBulkImport(false);
      fetchStamps(searchTerm);
    } catch { 
      toast.error('Error importing stamps'); 
    }
    finally { setLoading(false); }
  };

  const getInitials = (username) => username ? username.slice(0, 2).toUpperCase() : 'AD';

  return (
    <div className="dashboard">
      {/* ── Header ── */}
      <header className="dashboard-header no-print">
        <div className="container">
          <div className="header-content">
            {/* Brand */}
            <div className="header-brand">
              <VerifiedUserIcon className="brand-icon" />
              <div>
                <span className="brand-title">Stamp Verification System</span>
                <span className="brand-sub">Admin Portal</span>
              </div>
            </div>

            {/* User profile dropdown */}
            <div className="header-user" ref={dropdownRef}>
              <button className="user-profile-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
                <div className="user-avatar">{getInitials(currentUser.username)}</div>
                <div className="user-info">
                  <span className="user-name">{currentUser.username || 'Admin'}</span>
                  <span className="user-role">{currentUser.role || 'admin'}</span>
                </div>
                <KeyboardArrowDownIcon className={`dropdown-arrow ${dropdownOpen ? 'open' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    <div className="dropdown-avatar">{getInitials(currentUser.username)}</div>
                    <div>
                      <div className="dropdown-username">{currentUser.username}</div>
                      <div className="dropdown-role">{currentUser.role}</div>
                    </div>
                  </div>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item" onClick={() => { setShowChangePassword(true); setDropdownOpen(false); }}>
                    <LockResetIcon fontSize="small" /> Change Password
                  </button>
                  {currentUser.role === 'superadmin' && (
                    <button className="dropdown-item" onClick={() => { setShowManageAdmins(true); setDropdownOpen(false); }}>
                      <AdminPanelSettingsIcon fontSize="small" /> Manage Admins
                    </button>
                  )}
                  <div className="dropdown-divider" />
                  <button className="dropdown-item dropdown-item-danger" onClick={handleLogout}>
                    <LogoutIcon fontSize="small" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Main content ── */}
      <div className="container">
        <div className="dashboard-actions no-print">
          <div className="search-box">
            <SearchIcon className="search-icon" />
            <input
              type="text"
              placeholder="Search by name, CNIC, stamp number..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <div className="action-buttons">
            <button onClick={() => { setEditingStamp(null); setShowForm(true); }} className="btn btn-primary">
              <AddCircleIcon fontSize="small" /> Add New Stamp
            </button>
            <button onClick={() => setShowBulkImport(!showBulkImport)} className="btn btn-secondary">
              <UploadFileIcon fontSize="small" /> Bulk Import
            </button>
          </div>
        </div>

        {showBulkImport && (
          <div className="card no-print">
            <h3>Bulk Import from CSV</h3>
            <p>Upload a CSV file with stamp data.</p>
            <input type="file" accept=".csv" onChange={handleBulkImport} className="file-input" />
          </div>
        )}

        {loading ? (
          <div className="loading">Loading stamps...</div>
        ) : (
          <StampList 
            stamps={stamps} 
            onEdit={handleEdit} 
            onDelete={handleDelete} 
            onMultiDelete={handleMultiDelete}
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      {/* ── Modals ── */}
      {showForm && <StampForm stamp={editingStamp} onClose={handleFormClose} />}
      {showChangePassword && <ChangePasswordModal onClose={() => setShowChangePassword(false)} />}
      {showManageAdmins && <ManageAdminsModal onClose={() => setShowManageAdmins(false)} />}
      
      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
        onConfirm={deleteModal.type === 'single' ? confirmDelete : confirmMultiDelete}
        title={deleteModal.type === 'single' ? "Delete Stamp" : "Delete Multiple Stamps"}
        message={deleteModal.type === 'single' 
          ? "Are you sure you want to delete this stamp?" 
          : `Are you sure you want to delete ${deleteModal.stampIds.length} stamps?`
        }
        itemName={deleteModal.stampName}
        itemCount={deleteModal.type === 'single' ? 1 : deleteModal.stampIds.length}
        type="stamp"
      />
    </div>
  );
}

export default Dashboard;
