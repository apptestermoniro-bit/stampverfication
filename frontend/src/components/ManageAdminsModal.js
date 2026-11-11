import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { authAPI } from '../services/api';
import DeleteConfirmModal from './DeleteConfirmModal';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import './Modal.css';

function ManageAdminsModal({ onClose }) {
  const [admins, setAdmins] = useState([]);
  const [form, setForm] = useState({ username: '', password: '', role: 'admin' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    adminId: null,
    adminName: '',
    adminRole: ''
  });
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => { fetchAdmins(); }, []);

  const fetchAdmins = async () => {
    try {
      const res = await authAPI.getAdmins();
      setAdmins(res.data.users);
    } catch {
      toast.error('Failed to load admin users');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.addAdmin(form);
      toast.success(`Admin "${form.username}" created`);
      setForm({ username: '', password: '', role: 'admin' });
      fetchAdmins();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create admin');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id, username, role) => {
    setDeleteModal({
      isOpen: true,
      adminId: id,
      adminName: username,
      adminRole: role
    });
  };

  const confirmDelete = async () => {
    try {
      await authAPI.deleteAdmin(deleteModal.adminId);
      toast.success(`Admin "${deleteModal.adminName}" deleted successfully`);
      fetchAdmins();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete admin');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box modal-box-wide">
        <div className="modal-box-header">
          <div className="modal-box-title">
            <AdminPanelSettingsIcon className="modal-title-icon" />
            <span>Manage Admin Users</span>
          </div>
          <button className="icon-btn" onClick={onClose}><CloseIcon /></button>
        </div>
        <div className="modal-box-body">
          {/* Add new admin form */}
          <div className="admin-add-section">
            <h4 className="section-subtitle"><PersonAddIcon fontSize="small" /> Add New Admin</h4>
            <form onSubmit={handleAdd} className="admin-add-form">
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="Enter username"
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <div className="input-with-icon">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min 6 characters"
                    required
                  />
                  <button type="button" className="input-icon-btn" onClick={() => setShowPass(!showPass)}>
                    {showPass ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="admin">Admin</option>
                  <option value="superadmin">Super Admin</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Admin'}
              </button>
            </form>
          </div>

          {/* Existing admins list */}
          <div className="admin-list-section">
            <h4 className="section-subtitle">Existing Admins ({admins.length})</h4>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Created</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((a) => (
                    <tr key={a.id} className={a.id === currentUser.id ? 'current-user-row' : ''}>
                      <td>
                        {a.username}
                        {a.id === currentUser.id && <span className="you-badge">You</span>}
                      </td>
                      <td><span className={`role-badge role-${a.role}`}>{a.role}</span></td>
                      <td>{new Date(a.created_at).toLocaleDateString()}</td>
                      <td>
                        {a.id !== currentUser.id ? (
                          <button
                            className="icon-btn icon-btn-danger"
                            onClick={() => handleDelete(a.id, a.username, a.role)}
                            title="Delete admin"
                          >
                            <DeleteIcon fontSize="small" />
                          </button>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <DeleteConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
          onConfirm={confirmDelete}
          title={`Delete ${deleteModal.adminRole === 'superadmin' ? 'Super Admin' : 'Admin'}`}
          message={`Are you sure you want to delete ${deleteModal.adminRole === 'superadmin' ? 'super admin' : 'admin'} user "${deleteModal.adminName}"?`}
          itemName={deleteModal.adminName}
          type="admin"
        />
      </div>
    </div>
  );
}

export default ManageAdminsModal;
