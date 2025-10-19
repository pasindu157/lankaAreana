import React, { useEffect, useState, useCallback } from 'react';
import OPM_sideBar from './OPM_sideBar';
import AIChatAssistant from '../../components/AIChatAssistant';
import './styles/opm-dashboard.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faChartLine, 
  faUsers, 
  faWarehouse, 
  faCalendarAlt, 
  faDollarSign,
  faTrophy,
  faExclamationTriangle,
  faCheckCircle,
  faClock,
  faRefresh,
  faArrowUp,
  faArrowDown,
  faEye,
  faEdit,
  faTrash,
  faPlus,
  faBuilding,
  faCogs,
  faClipboardList,
  faMoneyBillWave,
  faChartBar,
  faArrowUp as faTrendingUp,
  faArrowDown as faTrendingDown,
  faEquals,
  faRobot
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const OPM_dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [stats, setStats] = useState({
    totalVenues: 0,
    totalEquipments: 0,
    totalRentals: 0,
    totalRevenue: 0,
    activeRentals: 0,
    completedRentals: 0,
    monthlyRevenue: 0,
    weeklyRevenue: 0
  });
  const [equipments, setEquipments] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [venues, setVenues] = useState([]);
  const [recentRentals, setRecentRentals] = useState([]);
  const [equipmentStats, setEquipmentStats] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const navigate = useNavigate();

  // Fetch all dashboard data
  const fetchDashboardData = useCallback(async () => {
    try {
      setRefreshing(true);
      
      // Fetch all data in parallel
      const [equipmentsRes, rentalsRes, venuesRes] = await Promise.all([
        axios.get('http://localhost:8080/api/operation-manager/get-equipments', { withCredentials: true }),
        axios.get('http://localhost:8080/api/operation-manager/get-rentals', { withCredentials: true }),
        axios.get('http://localhost:8080/api/operation-manager/get-venues', { withCredentials: true })
      ]);

      if (equipmentsRes.status === 200) {
        setEquipments(equipmentsRes.data.data || []);
      }

      if (rentalsRes.status === 200) {
        setRentals(rentalsRes.data.data || []);
      }

      if (venuesRes.status === 200) {
        setVenues(venuesRes.data.data || []);
      }

      // Calculate statistics
      calculateStats(equipmentsRes.data.data || [], rentalsRes.data.data || [], venuesRes.data.data || []);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      } else {
        toast.error('Failed to load dashboard data', { autoClose: 2000 });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

  // Calculate statistics
  const calculateStats = (equipmentData, rentalData, venueData) => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

    // Calculate revenue
    const totalRevenue = rentalData.reduce((sum, rental) => sum + (rental.fullPrice || 0), 0);
    const weeklyRevenue = rentalData
      .filter(rental => new Date(rental.rentDate) >= oneWeekAgo)
      .reduce((sum, rental) => sum + (rental.fullPrice || 0), 0);
    const monthlyRevenue = rentalData
      .filter(rental => {
        const rentalDate = new Date(rental.rentDate);
        return rentalDate >= firstDayOfMonth && rentalDate <= lastDayOfMonth;
      })
      .reduce((sum, rental) => sum + (rental.fullPrice || 0), 0);

    // Calculate rental status counts
    const activeRentals = rentalData.filter(rental => rental.status === 'active').length;
    const completedRentals = rentalData.filter(rental => rental.status === 'completed').length;

    // Calculate equipment statistics by category
    const equipmentCategories = {};
    equipmentData.forEach(equipment => {
      const category = getEquipmentCategory(equipment.item);
      if (!equipmentCategories[category]) {
        equipmentCategories[category] = {
          name: category,
          count: 0,
          totalValue: 0,
          available: 0
        };
      }
      equipmentCategories[category].count += equipment.quantity || 0;
      equipmentCategories[category].totalValue += (equipment.quantity || 0) * (equipment.price || 0);
      if (equipment.status === 'available') {
        equipmentCategories[category].available += equipment.quantity || 0;
      }
    });

    const equipmentStatsArray = Object.values(equipmentCategories);

    // Get recent rentals (last 5)
    const recentRentalsData = rentalData
      .sort((a, b) => new Date(b.rentDate) - new Date(a.rentDate))
      .slice(0, 5);

    // Calculate monthly data for chart
    const monthlyChartData = Array.from({ length: 12 }, (_, index) => {
      const monthStart = new Date(selectedYear, index, 1);
      const monthEnd = new Date(selectedYear, index + 1, 0);
      
      const monthRentals = rentalData.filter(rental => {
        const rentalDate = new Date(rental.rentDate);
        return rentalDate >= monthStart && rentalDate <= monthEnd;
      });
      
      const revenue = monthRentals.reduce((sum, rental) => sum + (rental.fullPrice || 0), 0);
      const count = monthRentals.length;
      
      return {
        month: monthStart.toLocaleDateString('en-US', { month: 'short' }),
        monthIndex: index,
        revenue,
        count
      };
    });

    setStats({
      totalVenues: venueData.length,
      totalEquipments: equipmentData.length,
      totalRentals: rentalData.length,
      totalRevenue,
      activeRentals,
      completedRentals,
      monthlyRevenue,
      weeklyRevenue
    });

    setEquipmentStats(equipmentStatsArray);
    setRecentRentals(recentRentalsData);
    setMonthlyData(monthlyChartData);
  };

  // Helper function to categorize equipment
  const getEquipmentCategory = (itemName) => {
    const name = itemName.toLowerCase();
    if (name.includes('football') || name.includes('soccer')) return 'Football';
    if (name.includes('cricket') || name.includes('bat') || name.includes('ball')) return 'Cricket';
    if (name.includes('tennis') || name.includes('racket')) return 'Tennis';
    if (name.includes('basketball') || name.includes('hoop')) return 'Basketball';
    if (name.includes('badminton') || name.includes('shuttle')) return 'Badminton';
    if (name.includes('volleyball')) return 'Volleyball';
    if (name.includes('table tennis') || name.includes('ping pong')) return 'Table Tennis';
    return 'Other';
  };

  // Real-time updates
  useEffect(() => {
    fetchDashboardData();

    // Set up real-time polling every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Update monthly data when year changes
  useEffect(() => {
    if (rentals.length > 0) {
      const monthlyChartData = Array.from({ length: 12 }, (_, index) => {
        const monthStart = new Date(selectedYear, index, 1);
        const monthEnd = new Date(selectedYear, index + 1, 0);
        
        const monthRentals = rentals.filter(rental => {
          const rentalDate = new Date(rental.rentDate);
          return rentalDate >= monthStart && rentalDate <= monthEnd;
        });
        
        const revenue = monthRentals.reduce((sum, rental) => sum + (rental.fullPrice || 0), 0);
        const count = monthRentals.length;
        
        return {
          month: monthStart.toLocaleDateString('en-US', { month: 'short' }),
          monthIndex: index,
          revenue,
          count
        };
      });
      setMonthlyData(monthlyChartData);
    }
  }, [selectedYear, rentals]);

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
      month: 'short',
      day: 'numeric'
    });
  };

  // Format time
  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="opm-dashboard-container">
        <OPM_sideBar />
        <div className="opm-dashboard-main">
          <div className="opm-dashboard-loading">
            <div className="opm-dashboard-spinner"></div>
            <p>Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="opm-dashboard-container">
      <OPM_sideBar />
      
      <div className="opm-dashboard-main">
        {/* Header */}
        <div className="opm-dashboard-header">
          <div className="opm-dashboard-title">
            <h1>Operations Manager Dashboard</h1>
            <p>Welcome back! Here's what's happening with your operations.</p>
          </div>
          <div className="opm-dashboard-actions">
            <button
              onClick={fetchDashboardData}
              className="opm-dashboard-refresh-btn"
              disabled={refreshing}
            >
              <FontAwesomeIcon icon={faRefresh} className={refreshing ? 'fa-spin' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="opm-dashboard-stats">
          <div className="opm-stat-card">
            <div className="opm-stat-icon">
              <FontAwesomeIcon icon={faBuilding} />
            </div>
            <div className="opm-stat-content">
              <div className="opm-stat-value">{stats.totalVenues}</div>
              <div className="opm-stat-label">Active Venues</div>
            </div>
          </div>

          <div className="opm-stat-card">
            <div className="opm-stat-icon">
              <FontAwesomeIcon icon={faWarehouse} />
            </div>
            <div className="opm-stat-content">
              <div className="opm-stat-value">{stats.totalEquipments}</div>
              <div className="opm-stat-label">Equipment Items</div>
            </div>
          </div>

          <div className="opm-stat-card">
            <div className="opm-stat-icon">
              <FontAwesomeIcon icon={faCalendarAlt} />
            </div>
            <div className="opm-stat-content">
              <div className="opm-stat-value">{stats.totalRentals}</div>
              <div className="opm-stat-label">Total Rentals</div>
            </div>
          </div>

          <div className="opm-stat-card">
            <div className="opm-stat-icon">
              <FontAwesomeIcon icon={faDollarSign} />
            </div>
            <div className="opm-stat-content">
              <div className="opm-stat-value">{formatCurrency(stats.totalRevenue)}</div>
              <div className="opm-stat-label">Total Revenue</div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="opm-dashboard-content">
          {/* Left Column */}
          <div className="opm-dashboard-left">
            

            {/* Recent Rentals */}
            <div className="opm-dashboard-card">
              <div className="opm-card-header">
                <h3>Recent Rentals</h3>
                <button className="opm-view-all-btn">
                  <FontAwesomeIcon icon={faEye} />
                  View All
                </button>
              </div>
              <div className="opm-recent-content">
                {recentRentals.length > 0 ? (
                  recentRentals.map((rental, index) => (
                    <div key={index} className="opm-recent-item">
                      <div className="opm-recent-info">
                        <div className="opm-recent-equipment">
                          {rental.equipment?.item || 'Unknown Equipment'}
                        </div>
                        <div className="opm-recent-customer">
                          {rental.user?.name || rental.user?.username || 'Unknown User'}
                        </div>
                      </div>
                      <div className="opm-recent-details">
                        <div className="opm-recent-date">{formatDate(rental.rentDate)}</div>
                        <div className="opm-recent-price">{formatCurrency(rental.fullPrice)}</div>
                      </div>
                      <div className="opm-recent-status">
                        <span className={`opm-status-badge opm-status-${rental.status}`}>
                          {rental.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="opm-recent-empty">
                    <FontAwesomeIcon icon={faCalendarAlt} />
                    <p>No recent rentals found</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="opm-dashboard-right">
            {/* Revenue Overview */}
            <div className="opm-dashboard-card">
              <div className="opm-card-header">
                <h3>Revenue Overview</h3>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="opm-year-selector"
                >
                  {Array.from({ length: 5 }, (_, i) => {
                    const year = new Date().getFullYear() - i;
                    return (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="opm-revenue-stats">
                <div className="opm-revenue-stat">
                  <div className="opm-revenue-label">Monthly Revenue</div>
                  <div className="opm-revenue-value">{formatCurrency(stats.monthlyRevenue)}</div>
                </div>
                <div className="opm-revenue-stat">
                  <div className="opm-revenue-label">Total Revenue</div>
                  <div className="opm-revenue-value">{formatCurrency(stats.weeklyRevenue)}</div>
                </div>
                <div className="opm-revenue-stat">
                  <div className="opm-revenue-label">Active Rentals</div>
                  <div className="opm-revenue-value">{stats.activeRentals}</div>
                </div>
                <div className="opm-revenue-stat">
                  <div className="opm-revenue-label">Completed Rentals</div>
                  <div className="opm-revenue-value">{stats.completedRentals}</div>
                </div>
              </div>
            </div>

            {/* Monthly Revenue Chart */}
            <div className="opm-dashboard-card">
              <div className="opm-card-header">
                <h3>Monthly Revenue Trend</h3>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="opm-year-selector"
                >
                  {Array.from({ length: 5 }, (_, i) => {
                    const year = new Date().getFullYear() - i;
                    return (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="opm-chart-container">
                <div className="opm-chart">
                  {monthlyData.map((data, index) => {
                    const maxRevenue = Math.max(...monthlyData.map(d => d.revenue));
                    const height = maxRevenue > 0 ? (data.revenue / maxRevenue) * 100 : 0;
                    
                    return (
                      <div key={index} className="opm-chart-bar-container">
                        <div className="opm-chart-bar" style={{ height: `${height}%` }}>
                          <div className="opm-chart-bar-value">
                            {formatCurrency(data.revenue)}
                          </div>
                        </div>
                        <div className="opm-chart-bar-label">{data.month}</div>
                      </div>
                    );
                  })}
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

      {/* Floating AI Assistant Button */}
      <button
        onClick={() => setIsAIChatOpen(true)}
        className="opm-floating-ai-btn"
        title="AI Assistant - Click for help"
      >
        <FontAwesomeIcon icon={faRobot} />
        <span className="opm-ai-btn-text">AI Assistant</span>
      </button>

      {/* AI Chat Assistant */}
      <AIChatAssistant
        isOpen={isAIChatOpen}
        onClose={() => setIsAIChatOpen(false)}
        userRole="operation_manager"
      />
    </div>
  );
};

export default OPM_dashboard;