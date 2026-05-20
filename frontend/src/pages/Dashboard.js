import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { stampsAPI } from '../services/api';
import StampForm from '../components/StampForm';
import StampList from '../components/StampList';
import './Dashboard.css';

function Dashboard() {
  const [stamps, setStamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingStamp, setEditingStamp] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showBulkImport, setShowBulkImport] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStamps();
  }, []);

  const fetchStamps = async (search = '') => {
    try {
      setLoading(true);
      const response = await stampsAPI.getAll(search);
      setStamps(response.data.stamps);
    } catch (error) {
      toast.error('Error fetching stamps');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    fetchStamps(value);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleAddNew = () => {
    setEditingStamp(null);
    setShowForm(true);
  };

  const handleEdit = (stamp) => {
    setEditingStamp(stamp);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this stamp?')) {
      try {
        await stampsAPI.delete(id);
        toast.success('Stamp deleted successfully');
        fetchStamps(searchTerm);
      } catch (error) {
        toast.error('Error deleting stamp');
      }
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
      toast.success(`Imported ${response.data.imported} stamps successfully`);
      if (response.data.errors.length > 0) {
        toast.warning(`${response.data.errors.length} rows had errors`);
      }
      setShowBulkImport(false);
      fetchStamps(searchTerm);
    } catch (error) {
      toast.error('Error importing stamps');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header no-print">
        <div className="container">
          <div className="header-content">
            <h1>Stamp Management System</h1>
            <button onClick={handleLogout} className="btn btn-danger">
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container">
        <div className="dashboard-actions no-print">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search by name, CNIC, stamp number..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <div className="action-buttons">
            <button onClick={handleAddNew} className="btn btn-primary">
              + Add New Stamp
            </button>
            <button onClick={() => setShowBulkImport(!showBulkImport)} className="btn btn-secondary">
              📁 Bulk Import
            </button>
          </div>
        </div>

        {showBulkImport && (
          <div className="card no-print">
            <h3>Bulk Import from CSV</h3>
            <p>Upload a CSV file with stamp data. The file should include all required fields.</p>
            <input
              type="file"
              accept=".csv"
              onChange={handleBulkImport}
              className="file-input"
            />
          </div>
        )}

        {loading ? (
          <div className="loading">Loading stamps...</div>
        ) : (
          <StampList
            stamps={stamps}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      {showForm && (
        <StampForm
          stamp={editingStamp}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
}

export default Dashboard;
