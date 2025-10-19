// AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import './styles/admin_dashboard.css';
import Admin_nav from './Admin_nav';
import AIChatbot from '../../components/AIChatbot';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUsers, 
  faDollar, 
  faCalendar, 
  faBuilding, 
  faShoppingCart,
  faBell, 
  faArrowUp, 
  faArrowDown,
  faRefresh,
  faSearch,
  faEye,
  faClock,
  faCheckCircle,
  faExclamationTriangle,
  faTimesCircle
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredTransactions, setFilteredTransactions] = useState([]);

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/api/admin/dashboard-stats');
      console.log('Dashboard API Response:', response.data);
      
      if (response.data.success) {
        const data = response.data.data;
        console.log('Dashboard Data:', data);
        console.log('Monthly Revenue Data:', data.charts?.monthlyRevenue);
        console.log('User Growth Data:', data.charts?.userGrowth);
        
        setDashboardData(data);
        setFilteredTransactions(data.recentTransactions || []);
        setLastUpdated(new Date());
        setError(null);
      } else {
        setError('Failed to fetch dashboard data');
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Filter transactions based on search term
  useEffect(() => {
    if (dashboardData && dashboardData.recentTransactions) {
      const filtered = dashboardData.recentTransactions.filter(transaction =>
        transaction.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredTransactions(filtered);
    }
  }, [searchTerm, dashboardData]);

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status icon and class
  const getStatusInfo = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return { icon: faCheckCircle, class: 'status-paid', text: 'Paid' };
      case 'not-paid':
      case 'notpaid':
        return { icon: faClock, class: 'status-pending', text: 'Pending' };
      case 'failed':
        return { icon: faTimesCircle, class: 'status-failed', text: 'Failed' };
      default:
        return { icon: faExclamationTriangle, class: 'status-unknown', text: 'Unknown' };
    }
  };

  // Stats cards data
  const statsCards = dashboardData ? [
    {
      title: 'Total Users',
      value: dashboardData.overview.totalUsers.toLocaleString(),
      change: `+${dashboardData.thisMonth.newUsers} this month`,
      positive: true,
      icon: faUsers,
      color: '#3B82F6'
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(dashboardData.overview.totalRevenue),
      change: `+${formatCurrency(dashboardData.thisMonth.revenue)} this month`,
      positive: true,
      icon: faDollar,
      color: '#10B981'
    },
    {
      title: 'Total Bookings',
      value: dashboardData.overview.totalBookings.toLocaleString(),
      change: `+${dashboardData.thisMonth.bookings} this month`,
      positive: true,
      icon: faCalendar,
      color: '#8B5CF6'
    },
    {
      title: 'Active Venues',
      value: `${dashboardData.overview.activeVenues}/${dashboardData.overview.totalVenues}`,
      change: `${Math.round((dashboardData.overview.activeVenues / dashboardData.overview.totalVenues) * 100)}% active`,
      positive: true,
      icon: faBuilding,
      color: '#F59E0B'
    },
    {
      title: 'Active Rentals',
      value: `${dashboardData.overview.activeRentals}/${dashboardData.overview.totalRentals}`,
      change: `${Math.round((dashboardData.overview.activeRentals / dashboardData.overview.totalRentals) * 100)}% active`,
      positive: true,
      icon: faShoppingCart,
      color: '#EF4444'
    }
  ] : [];

  if (loading) {
    return (
      <div className="admin-dash-container">
        <Admin_nav />
        <div className="admin-dash-main-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading dashboard data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dash-container">
        <Admin_nav />
        <div className="admin-dash-main-content">
          <div className="error-container">
            <FontAwesomeIcon icon={faExclamationTriangle} size="2x" />
            <h3>Error Loading Dashboard</h3>
            <p>{error}</p>
            <button onClick={fetchDashboardData} className="retry-btn">
              <FontAwesomeIcon icon={faRefresh} /> Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dash-container">
      <Admin_nav />

      <div className="admin-dash-main-content">
        {/* Header */}
        <div className="admin-dash-dashboard-header">
          <div>
          <h1 className="admin-dash-page-title">Dashboard Overview</h1>
            <p className="admin-dash-subtitle">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          </div>
          <div className="admin-dash-header-actions">
            <div className="admin-dash-search-box">
              <FontAwesomeIcon icon={faSearch} />
              <input 
                type="text" 
                placeholder="Search transactions..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={fetchDashboardData} 
              className="admin-dash-refresh-btn"
              title="Refresh Data"
            >
              <FontAwesomeIcon icon={faRefresh} />
            </button>
            <a href="#" className="admin-dash-notification-btn">
              <FontAwesomeIcon icon={faBell} />
              <span className="admin-dash-notification-badge">3</span>
            </a>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="admin-dash-stats-cards">
          {statsCards.map((stat, index) => (
            <div key={index} className="admin-dash-stat-card">
              <div className="admin-dash-stat-header">
                <div className="admin-dash-stat-title">{stat.title}</div>
                <div 
                  className="admin-dash-stat-icon"
                  style={{ backgroundColor: `${stat.color}20`, color: stat.color }}
                >
                  <FontAwesomeIcon icon={stat.icon} />
                </div>
              </div>
              <div className="admin-dash-stat-value">{stat.value}</div>
              <div className={`admin-dash-stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                <FontAwesomeIcon 
                  icon={stat.positive ? faArrowUp : faArrowDown} 
                  className="trend-icon"
                />
                {stat.change}
              </div>
            </div>
          ))}
        </div>


        {/* Recent Transactions */}
        <div className="admin-dash-dashboard-section">
          <div className="admin-dash-section-header">
            <h2 className="admin-dash-section-title">Recent Transactions</h2>
            <div className="admin-dash-section-actions">
              <span className="admin-dash-transaction-count">
                {filteredTransactions.length} transactions
              </span>
              <a href="#" className="admin-dash-view-all">
                <FontAwesomeIcon icon={faEye} />
                View All
              </a>
            </div>
          </div>
          <div className="admin-dash-card">
            {filteredTransactions.length > 0 ? (
              <div className="admin-dash-table-container">
            <table className="admin-dash-data-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>User</th>
                      <th>Venue</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                    {filteredTransactions.map((transaction, index) => {
                      const statusInfo = getStatusInfo(transaction.status);
                      return (
                  <tr key={index}>
                          <td className="transaction-id">#{transaction.id.slice(-8)}</td>
                          <td className="user-name">{transaction.user}</td>
                          <td className="venue-name">{transaction.venue}</td>
                          <td className="transaction-date">{formatDate(transaction.date)}</td>
                          <td className="transaction-amount">{formatCurrency(transaction.amount)}</td>
                          <td>
                            <span className={`admin-dash-status ${statusInfo.class}`}>
                              <FontAwesomeIcon icon={statusInfo.icon} />
                              {statusInfo.text}
                      </span>
                    </td>
                  </tr>
                      );
                    })}
              </tbody>
            </table>
              </div>
            ) : (
              <div className="admin-dash-empty-state">
                <FontAwesomeIcon icon={faSearch} size="2x" />
                <p>No transactions found matching your search</p>
              </div>
            )}
          </div>
        </div>

        {/* Top Venues */}
        {dashboardData?.topVenues && dashboardData.topVenues.length > 0 && (
          <div className="admin-dash-dashboard-section">
            <div className="admin-dash-section-header">
              <h2 className="admin-dash-section-title">Top Performing Venues</h2>
            </div>
            <div className="admin-dash-card">
              <div className="admin-dash-venues-list">
                {dashboardData.topVenues.map((venue, index) => (
                  <div key={index} className="admin-dash-venue-item">
                    <div className="admin-dash-venue-rank">#{index + 1}</div>
                    <div className="admin-dash-venue-info">
                      <h4>{venue.venueName}</h4>
                      <p>{venue.bookings} bookings • {formatCurrency(venue.revenue)} revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* AI Chatbot */}
      <AIChatbot />
    </div>
  );
};

export default AdminDashboard;