// AdminVenueOversight.jsx
import React, { useState, useEffect, useCallback } from 'react';
import './styles/admin_venue_oversight.css';
import Admin_nav from './Admin_nav';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faDownload, 
  faPlus, 
  faEye, 
  faChartPie, 
  faSearch, 
  faFilter, 
  faRefresh,
  faMapMarkerAlt,
  faCalendarAlt,
  faUsers,
  faCog,
  faEdit,
  faTrash,
  faCheckCircle,
  faExclamationTriangle,
  faTimesCircle,
  faBuilding,
  faClock,
  faDollarSign,
  faStar,
  faChevronDown,
  faChevronUp
} from "@fortawesome/free-solid-svg-icons";
import axios from 'axios';

const AdminVenueOversight = () => {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    totalVenues: 0,
    activeVenues: 0,
    maintenanceVenues: 0,
    totalBookings: 0,
    totalRevenue: 0,
    averageRating: 0
  });

  // Fetch venues data with real-time updates
  const fetchVenues = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/api/admin/get-venue-bookings', { withCredentials: true });
      setVenues(response.data.data || []);
      setError('');
    } catch (err) {
      setError('Failed to fetch venues data');
      console.error('Error fetching venues:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Calculate statistics
  const calculateStats = useCallback((venueData) => {
    const totalVenues = venueData.length;
    const activeVenues = venueData.filter(v => v.status === 'active').length;
    const maintenanceVenues = venueData.filter(v => v.status === 'under_maintenance').length;
    const totalBookings = venueData.reduce((total, venue) => {
      return total + (parseInt(venue.bookings) || 0);
    }, 0);
    
    setStats({
      totalVenues,
      activeVenues,
      maintenanceVenues,
      totalBookings,
      totalRevenue: totalBookings * 5000, // Assuming average booking price
      averageRating: 4.2 // Mock data - would come from reviews
    });
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchVenues();
  }, [fetchVenues]);

  // Update stats when venues change
  useEffect(() => {
    if (venues.length > 0) {
      calculateStats(venues);
    }
  }, [venues, calculateStats]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(fetchVenues, 30000);
    return () => clearInterval(interval);
  }, [fetchVenues]);

  // Filter and sort venues
  const filteredAndSortedVenues = venues
    .filter(venue => {
      const matchesSearch = venue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          venue.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || venue.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (sortBy === 'bookings') {
        aValue = parseInt(aValue) || 0;
        bValue = parseInt(bValue) || 0;
      }
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleRefresh = () => {
    fetchVenues();
  };

  const handleViewVenue = (venue) => {
    setSelectedVenue(venue);
    setShowModal(true);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <FontAwesomeIcon icon={faCheckCircle} className="status-icon active" />;
      case 'under_maintenance':
        return <FontAwesomeIcon icon={faExclamationTriangle} className="status-icon maintenance" />;
      case 'inactive':
        return <FontAwesomeIcon icon={faTimesCircle} className="status-icon inactive" />;
      default:
        return <FontAwesomeIcon icon={faClock} className="status-icon pending" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#10B981';
      case 'under_maintenance':
        return '#F59E0B';
      case 'inactive':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  if (loading) {
    return (
      <div className="admin-venue-oversight">
        <Admin_nav />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading venues data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-venue-oversight">
        <Admin_nav />
        <div className="error-container">
          <FontAwesomeIcon icon={faExclamationTriangle} className="error-icon" />
          <h3>Error: {error}</h3>
          <button onClick={handleRefresh} className="retry-btn">
            <FontAwesomeIcon icon={faRefresh} /> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-venue-oversight">
      <Admin_nav />

      {/* Main Content */}
      <div className="admin-vo-main-content">
        {/* Page Header */}
        <div className="admin-vo-page-header">
          <div className="header-left">
            <h1 className="admin-vo-page-title">
              <FontAwesomeIcon icon={faBuilding} className="title-icon" />
              Venue & Service Oversight
            </h1>
            <p className="page-subtitle">Manage and monitor all venue operations</p>
          </div>
          <div className="admin-vo-header-actions">
            <button className="admin-vo-btn admin-vo-btn-secondary" onClick={handleRefresh}>
              <FontAwesomeIcon icon={faRefresh} /> Refresh
            </button>
          
           
          </div>
        </div>

        {/* Stats Cards */}
        <div className="admin-vo-stats-cards">
          <div className="admin-vo-stat-card">
            <div className="stat-card-header">
              <div className="stat-icon total">
                <FontAwesomeIcon icon={faBuilding} />
              </div>
              <div className="stat-trend positive">+12%</div>
            </div>
            <div className="stat-value">{stats.totalVenues}</div>
            <div className="stat-label">Total Venues</div>
          </div>
          
          <div className="admin-vo-stat-card">
            <div className="stat-card-header">
              <div className="stat-icon active">
                <FontAwesomeIcon icon={faCheckCircle} />
              </div>
              <div className="stat-trend positive">+8%</div>
            </div>
            <div className="stat-value">{stats.activeVenues}</div>
            <div className="stat-label">Active Venues</div>
          </div>
          
          <div className="admin-vo-stat-card">
            <div className="stat-card-header">
              <div className="stat-icon maintenance">
                <FontAwesomeIcon icon={faCog} />
              </div>
              <div className="stat-trend negative">+2%</div>
            </div>
            <div className="stat-value">{stats.maintenanceVenues}</div>
            <div className="stat-label">Under Maintenance</div>
          </div>
          
          <div className="admin-vo-stat-card">
            <div className="stat-card-header">
              <div className="stat-icon bookings">
                <FontAwesomeIcon icon={faCalendarAlt} />
              </div>
              <div className="stat-trend positive">+15%</div>
            </div>
            <div className="stat-value">{stats.totalBookings}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          
          <div className="admin-vo-stat-card">
            <div className="stat-card-header">
              <div className="stat-icon revenue">
                <FontAwesomeIcon icon={faDollarSign} />
              </div>
              <div className="stat-trend positive">+22%</div>
            </div>
            <div className="stat-value">LKR {stats.totalRevenue.toLocaleString()}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
          
          <div className="admin-vo-stat-card">
            <div className="stat-card-header">
              <div className="stat-icon rating">
                <FontAwesomeIcon icon={faStar} />
              </div>
              <div className="stat-trend positive">+0.3</div>
            </div>
            <div className="stat-value">{stats.averageRating}</div>
            <div className="stat-label">Average Rating</div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="search-filter-bar">
          <div className="search-container">
            <FontAwesomeIcon icon={faSearch} className="search-icon" />
            <input
              type="text"
              placeholder="Search venues by name or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-container">
            <button 
              className={`filter-toggle ${showFilters ? 'active' : ''}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <FontAwesomeIcon icon={faFilter} />
              Filters
              <FontAwesomeIcon icon={showFilters ? faChevronUp : faChevronDown} />
            </button>
            
            {showFilters && (
              <div className="filter-dropdown">
                <div className="filter-group">
                  <label>Status</label>
                  <select 
                    value={statusFilter} 
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="filter-select"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="under_maintenance">Under Maintenance</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                
                <div className="filter-group">
                  <label>Sort By</label>
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="filter-select"
                  >
                    <option value="name">Name</option>
                    <option value="location">Location</option>
                    <option value="status">Status</option>
                    <option value="bookings">Bookings</option>
                  </select>
                </div>
                
                <div className="filter-group">
                  <label>Order</label>
                  <select 
                    value={sortOrder} 
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="filter-select"
                  >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Venues Table */}
        <div className="admin-vo-content-section">
          <div className="admin-vo-section-header">
            <h2 className="admin-vo-section-title">
              <FontAwesomeIcon icon={faBuilding} />
              Venue Management ({filteredAndSortedVenues.length} venues)
            </h2>
            <div className="section-actions">
              <span className="last-updated">
                Last updated: {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>
          
          <div className="table-container">
            <table className="admin-vo-data-table">
              <thead>
                <tr>
                  <th>Venue Details</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Bookings</th>
                  <th>Manager</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedVenues.map((venue) => (
                  <tr key={venue._id} className="venue-row">
                    <td className="venue-details">
                      <div className="venue-info">
                        <div className="venue-name">{venue.name}</div>
                        <div className="venue-id">ID: {venue._id.slice(-8)}</div>
                      </div>
                    </td>
                    <td className="venue-location">
                      <FontAwesomeIcon icon={faMapMarkerAlt} className="location-icon" />
                      {venue.location}
                    </td>
                    <td className="venue-status">
                      <div 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(venue.status) + '20', color: getStatusColor(venue.status) }}
                      >
                        {getStatusIcon(venue.status)}
                        {venue.status.replace('_', ' ').toUpperCase()}
                      </div>
                    </td>
                    <td className="venue-bookings">
                      <div className="bookings-info">
                        <span className="bookings-count">{venue.bookings}</span>
                        <span className="bookings-label">bookings</span>
                      </div>
                    </td>
                    <td className="venue-manager">
                      <div className="manager-info">
                        <div className="manager-avatar">
                          <FontAwesomeIcon icon={faUsers} />
                        </div>
                        <div className="manager-details">
                          <div className="manager-name">Manager Name</div>
                          <div className="manager-email">manager@email.com</div>
                        </div>
                      </div>
                    </td>
                    <td className="venue-actions">
                      <div className="action-buttons">
                        <button 
                          className="action-btn view-btn"
                          onClick={() => handleViewVenue(venue)}
                          title="View Details"
                        >
                          <FontAwesomeIcon icon={faEye} />
                        </button>
                       
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredAndSortedVenues.length === 0 && (
              <div className="no-data">
                <FontAwesomeIcon icon={faBuilding} className="no-data-icon" />
                <h3>No venues found</h3>
                <p>Try adjusting your search or filter criteria</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Venue Details Modal */}
      {showModal && selectedVenue && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Venue Details</h3>
              <button 
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                <FontAwesomeIcon icon={faTimesCircle} />
              </button>
            </div>
            <div className="modal-body">
              <div className="venue-detail-grid">
                <div className="detail-item">
                  <label>Venue Name</label>
                  <span>{selectedVenue.name}</span>
                </div>
                <div className="detail-item">
                  <label>Location</label>
                  <span>{selectedVenue.location}</span>
                </div>
                <div className="detail-item">
                  <label>Status</label>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(selectedVenue.status) + '20', color: getStatusColor(selectedVenue.status) }}
                  >
                    {selectedVenue.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Total Bookings</label>
                  <span>{selectedVenue.bookings}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="admin-vo-btn admin-vo-btn-secondary" onClick={() => setShowModal(false)}>
                Close
              </button>
              <button className="admin-vo-btn admin-vo-btn-primary">
                Edit Venue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVenueOversight;