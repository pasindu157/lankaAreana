import React, { useState, useEffect, useCallback } from 'react';
import OPM_sideBar from './OPM_sideBar';
import './styles/opm-profile.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, 
  faEnvelope, 
  faPhone, 
  faBuilding, 
  faWarehouse, 
  faCalendarAlt, 
  faDollarSign,
  faTrophy,
  faEdit,
  faSave,
  faTimes,
  faCamera,
  faChartLine,
  faStar,
  faCheckCircle,
  faClock,
  faRefresh
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';

const OPM_profile = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    _id: '',
    name: '',
    email: '',
    mobile: '',
    status: 'Active',
    profileImage: '',
    role: 'operation_manager',
    createdAt: '',
    totalVenues: 0,
    totalEquipments: 0,
    totalRentals: 0,
    totalRevenue: 0,
    currentYearRevenue: 0,
    activeRentals: 0,
    completedRentals: 0,
    rating: 4.8
  });
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    mobile: ''
  });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Fetch profile data
  const fetchProfileData = useCallback(async () => {
    try {
      setRefreshing(true);
      
      const response = await axios.get('http://localhost:8080/api/operation-manager/profile', { 
        withCredentials: true 
      });

      if (response.status === 200) {
        const data = response.data.data;
        console.log('Profile data received:', data);
        console.log('Profile image field:', data.profileImage);
        setProfileData(data);
        setEditForm({
          name: data.name || '',
          email: data.email || '',
          mobile: data.mobile || ''
        });
        // Set image preview - handle both cases where profileImage might be a full URL or just filename
        if (data.profileImage && data.profileImage.trim() !== '') {
          let imageUrl;
          
          if (data.profileImage.startsWith('http')) {
            // Already a full URL
            imageUrl = data.profileImage;
          } else {
            // Just filename - image is in frontend public/uploads folder
            imageUrl = `/uploads/${data.profileImage}`;
          }
          
          console.log('Setting image preview to:', imageUrl);
          setImagePreview(imageUrl);
        } else {
          console.log('No profile image found or empty string');
          setImagePreview('');
        }
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
      if (error.response?.status === 401) {
        toast.error('Please log in to view profile');
      } else {
        toast.error('Failed to load profile data');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Real-time updates
  useEffect(() => {
    fetchProfileData();

    // Set up real-time polling every 30 seconds
    const interval = setInterval(() => {
      fetchProfileData();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchProfileData]);

  // Handle edit toggle
  const handleEditToggle = () => {
    setEditing(!editing);
    if (editing) {
      // Reset form if canceling edit
      setEditForm({
        name: profileData.name || '',
        email: profileData.email || '',
        mobile: profileData.mobile || ''
      });
      setProfileImage(null);
      // Reset image preview to original profile image
      if (profileData.profileImage) {
        const imageUrl = profileData.profileImage.startsWith('http') 
          ? profileData.profileImage 
          : `/uploads/${profileData.profileImage}`;
        setImagePreview(imageUrl);
      } else {
        setImagePreview('');
      }
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle profile update
  const handleUpdateProfile = async () => {
    try {
      const formData = new FormData();
      formData.append('name', editForm.name);
      formData.append('email', editForm.email);
      formData.append('mobile', editForm.mobile);
      
      if (profileImage) {
        formData.append('profileImage', profileImage);
      }

      const response = await axios.put('http://localhost:8080/api/operation-manager/profile', formData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.status === 200) {
        toast.success('Profile updated successfully!');
        setEditing(false);
        fetchProfileData(); // Refresh data
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to update profile');
      }
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="opm-profile-container">
        <OPM_sideBar />
        <div className="opm-profile-main">
          <div className="opm-profile-loading">
            <div className="opm-profile-spinner"></div>
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="opm-profile-container">
      <OPM_sideBar />
      
      <div className="opm-profile-main">
        {/* Header */}
        <div className="opm-profile-header">
          <div className="opm-profile-title">
            <h1>My Profile</h1>
            <p>Manage your personal information and view your performance metrics</p>
          </div>
            <div className="opm-profile-actions">
            <button
              onClick={fetchProfileData}
              className="opm-profile-refresh-btn"
              disabled={refreshing}
            >
              <FontAwesomeIcon icon={faRefresh} className={refreshing ? 'fa-spin' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              onClick={handleEditToggle}
              className={`opm-profile-edit-btn ${editing ? 'cancel' : 'edit'}`}
            >
              <FontAwesomeIcon icon={editing ? faTimes : faEdit} />
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
           
          </div>
        </div>

        {/* Profile Content */}
        <div className="opm-profile-content">
          {/* Profile Card */}
          <div className="opm-profile-card">
            <div className="opm-profile-image-section">
              <div className="opm-profile-image-container">
                {imagePreview ? (
                  <img 
                    src={imagePreview} 
                    alt="Profile" 
                    className="opm-profile-image"
                    onError={(e) => {
                      console.log('Image failed to load:', imagePreview);
                      console.log('Error:', e);
                      setImagePreview(''); // Reset to placeholder if image fails to load
                    }}
                    onLoad={() => console.log('Image loaded successfully:', imagePreview)}
                  />
                ) : (
                  <div className="opm-profile-image-placeholder">
                    <FontAwesomeIcon icon={faUser} />
                  </div>
                )}
                {editing && (
                  <label className="opm-profile-image-upload">
                    <FontAwesomeIcon icon={faCamera} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                )}
              </div>
              <div className="opm-profile-basic-info">
                <h2>{profileData.name}</h2>
                <p className="opm-profile-role">Operations Manager</p>
                <div className="opm-profile-status">
                  <span className={`opm-status-badge ${profileData.status.toLowerCase()}`}>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    {profileData.status}
                  </span>
                </div>
                <div className="opm-profile-rating">
                  <FontAwesomeIcon icon={faStar} />
                  <span>{profileData.rating}</span>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="opm-profile-contact">
              <h3>Contact Information</h3>
              <div className="opm-contact-grid">
                <div className="opm-contact-item">
                  <FontAwesomeIcon icon={faEnvelope} />
                  <div>
                    <label>Email</label>
                    {editing ? (
                      <input
                        type="email"
                        name="email"
                        value={editForm.email}
                        onChange={handleInputChange}
                        className="opm-profile-input"
                      />
                    ) : (
                      <span>{profileData.email}</span>
                    )}
                  </div>
                </div>
                <div className="opm-contact-item">
                  <FontAwesomeIcon icon={faPhone} />
                  <div>
                    <label>Mobile</label>
                    {editing ? (
                      <input
                        type="tel"
                        name="mobile"
                        value={editForm.mobile}
                        onChange={handleInputChange}
                        className="opm-profile-input"
                      />
                    ) : (
                      <span>{profileData.mobile}</span>
                    )}
                  </div>
                </div>
                <div className="opm-contact-item">
                  <FontAwesomeIcon icon={faUser} />
                  <div>
                    <label>Full Name</label>
                    {editing ? (
                      <input
                        type="text"
                        name="name"
                        value={editForm.name}
                        onChange={handleInputChange}
                        className="opm-profile-input"
                      />
                    ) : (
                      <span>{profileData.name}</span>
                    )}
                  </div>
                </div>
                <div className="opm-contact-item">
                  <FontAwesomeIcon icon={faCalendarAlt} />
                  <div>
                    <label>Member Since</label>
                    <span>{formatDate(profileData.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            {editing && (
              <div className="opm-profile-save-section">
                <button
                  onClick={handleUpdateProfile}
                  className="opm-profile-save-btn"
                >
                  <FontAwesomeIcon icon={faSave} />
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Statistics Cards */}
          <div className="opm-profile-stats">
            <div className="opm-stat-card">
              <div className="opm-stat-icon">
                <FontAwesomeIcon icon={faBuilding} />
              </div>
              <div className="opm-stat-content">
                <div className="opm-stat-value">{profileData.totalVenues}</div>
                <div className="opm-stat-label">Total Venues</div>
              </div>
            </div>

            <div className="opm-stat-card">
              <div className="opm-stat-icon">
                <FontAwesomeIcon icon={faWarehouse} />
              </div>
              <div className="opm-stat-content">
                <div className="opm-stat-value">{profileData.totalEquipments}</div>
                <div className="opm-stat-label">Equipment Items</div>
              </div>
            </div>

            <div className="opm-stat-card">
              <div className="opm-stat-icon">
                <FontAwesomeIcon icon={faCalendarAlt} />
              </div>
              <div className="opm-stat-content">
                <div className="opm-stat-value">{profileData.totalRentals}</div>
                <div className="opm-stat-label">Total Rentals</div>
              </div>
            </div>

            <div className="opm-stat-card">
              <div className="opm-stat-icon">
                <FontAwesomeIcon icon={faDollarSign} />
              </div>
              <div className="opm-stat-content">
                <div className="opm-stat-value">{formatCurrency(profileData.totalRevenue)}</div>
                <div className="opm-stat-label">Total Revenue</div>
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="opm-profile-metrics">
            <div className="opm-metrics-card">
              <h3>Performance Metrics</h3>
              <div className="opm-metrics-grid">
                <div className="opm-metric-item">
                  <div className="opm-metric-icon">
                    <FontAwesomeIcon icon={faChartLine} />
                  </div>
                  <div className="opm-metric-content">
                    <div className="opm-metric-value">{formatCurrency(profileData.currentYearRevenue)}</div>
                    <div className="opm-metric-label">This Year Revenue</div>
                  </div>
                </div>

                <div className="opm-metric-item">
                  <div className="opm-metric-icon">
                    <FontAwesomeIcon icon={faClock} />
                  </div>
                  <div className="opm-metric-content">
                    <div className="opm-metric-value">{profileData.activeRentals}</div>
                    <div className="opm-metric-label">Active Rentals</div>
                  </div>
                </div>

                <div className="opm-metric-item">
                  <div className="opm-metric-icon">
                    <FontAwesomeIcon icon={faTrophy} />
                  </div>
                  <div className="opm-metric-content">
                    <div className="opm-metric-value">{profileData.completedRentals}</div>
                    <div className="opm-metric-label">Completed Rentals</div>
                  </div>
                </div>

                <div className="opm-metric-item">
                  <div className="opm-metric-icon">
                    <FontAwesomeIcon icon={faStar} />
                  </div>
                  <div className="opm-metric-content">
                    <div className="opm-metric-value">{profileData.rating}</div>
                    <div className="opm-metric-label">Performance Rating</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
};

export default OPM_profile;
