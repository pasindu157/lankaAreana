import Admin_nav from './Admin_nav'
import './styles/finance.css'
import {useEffect, useState} from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEdit, faDownload, faSearch, faFilter, faChartLine, faDollarSign, faExclamationTriangle, faCog, faFileExport } from '@fortawesome/free-solid-svg-icons'
import Booking_additional from './Booking_additional';
import dollar from '../../images/dollar.png'
import refund from '../../images/refund.png'
import commission from '../../images/commission.png'
import danger from '../../images/danger.png'
import payout from '../../images/payout.png'
import white_commission from '../../images/white_commission.png'
import white_report from '../../images/white_report.png'
import axios from 'axios'
import { useNavigate } from 'react-router-dom';
import {ToastContainer,toast} from 'react-toastify'
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Finance() {
  const [bookings, setBookings] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [settings, setSettings] = useState({ commissionRate: 10, platformFee: 5, currency: 'LKR' });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCommissionModal, setShowCommissionModal] = useState(false);
  const [commissionRate, setCommissionRate] = useState(10);
  const [platformFee, setPlatformFee] = useState(5);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const navigate = useNavigate();
  const [activeTable, setActiveTable] = useState("bookings");
  const [additionalDetails, setAdditionalDetails] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchBookings(),
        fetchRentals(),
        fetchSettings()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      console.log("=== Fetching bookings ===");
      const res = await axios.get('http://localhost:8080/get-bookings', {
        withCredentials: true
      });
      console.log("Bookings API response:", res);
      if (res.status === 200) {
        console.log("Bookings data received:", res.data);
        setBookings(res.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      console.error('Error response:', error.response);
      if (error.response) {
        if (error.response.status === 400) {
          navigate('/log');
        } else if (error.response.status === 404) {
          toast.error("Bookings not found", { autoClose: 1500 });
        } else if (error.response.status === 500) {
          toast.error("Internal server error", { autoClose: 1500 });
        }
      } else {
        toast.error("Network error - is the backend server running?", { autoClose: 3000 });
      }
    }
  };

  const fetchRentals = async () => {
    try {
      console.log("=== Fetching rentals ===");
      const res = await axios.get('http://localhost:8080/get-rentals', {
        withCredentials: true
      });
      console.log("Rentals API response:", res);
      if (res.status === 200) {
        console.log("Rentals data received:", res.data);
        setRentals(res.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching rentals:', error);
      console.error('Error response:', error.response);
      if (error.response) {
        if (error.response.status === 400) {
          navigate('/log');
        } else if (error.response.status === 404) {
          toast.error("Rentals not found", { autoClose: 1500 });
        } else if (error.response.status === 500) {
          toast.error("Internal server error", { autoClose: 1500 });
        }
      } else {
        toast.error("Network error - is the backend server running?", { autoClose: 3000 });
      }
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await axios.get('http://localhost:8080/get-settings', {
        withCredentials: true
      });
      if (res.status === 200) {
        setSettings(res.data.data);
        setCommissionRate(res.data.data.commissionRate);
        setPlatformFee(res.data.data.platformFee);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const updateSettings = async () => {
    try {
      const res = await axios.put('http://localhost:8080/update-settings', {
        commissionRate: parseFloat(commissionRate),
        platformFee: parseFloat(platformFee)
      }, {
        withCredentials: true
      });
      
      if (res.status === 200) {
        setSettings(res.data.data);
        setShowCommissionModal(false);
        toast.success("Settings updated successfully!", { autoClose: 2000 });
      }
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error("Failed to update settings", { autoClose: 2000 });
    }
  };

  // Calculate financial metrics
  const totalRevenue = bookings.reduce((sum, booking) => {
    if (booking.status === "confirmed") {
      return sum + booking.price;
    }
    return sum;
  }, 0);

  const totalRentalRevenue = rentals.reduce((sum, rental) => {
    const now = new Date();
    const endTime = new Date(rental.endTime);
    
    // Calculate status dynamically like in the backend
    let status = rental.status || "upcoming";
    if (status !== "cancelled" && status !== "completed") {
      if (now > endTime) {
        status = "completed";
      } else if (now >= new Date(rental.startTime) && now <= endTime) {
        status = "active";
      }
    }
    
    if (status === "completed") {
      return sum + (rental.fullPrice || 0);
    }
    return sum;
  }, 0);

  const pendingRefunds = bookings.reduce((sum, booking) => {
    if (booking.status === "cancelled") {
      return sum + booking.price;
    }
    return sum;
  }, 0);

  const totalCommission = (totalRevenue + totalRentalRevenue) * (settings.commissionRate / 100);
  const totalPlatformFee = (totalRevenue + totalRentalRevenue) * (settings.platformFee / 100);

  // Generate chart data for monthly revenue
  const generateChartData = () => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const currentYear = selectedYear;

    // Calculate monthly revenue from bookings
    const monthlyRevenue = months.map((month, index) => {
      const startDate = new Date(selectedYear, index, 1);
      const endDate = new Date(selectedYear, index + 1, 0, 23, 59, 59);
      
      return bookings
        .filter(booking => {
          const bookingDate = new Date(booking.date);
          return bookingDate >= startDate && bookingDate <= endDate && booking.status === 'confirmed';
        })
        .reduce((sum, booking) => sum + booking.price, 0);
    });

    // Calculate monthly revenue from rentals
    const monthlyRentalRevenue = months.map((month, index) => {
      const startDate = new Date(selectedYear, index, 1);
      const endDate = new Date(selectedYear, index + 1, 0, 23, 59, 59);
      
      const monthlyRentals = rentals.filter(rental => {
        // Try different possible date fields
        const rentalDate = new Date(rental.rentDate || rental.date || rental.createdAt);
        const now = new Date();
        const endTime = new Date(rental.endTime);
        
        // Calculate status dynamically like in the backend
        let status = rental.status || "upcoming";
        if (status !== "cancelled" && status !== "completed") {
          if (now > endTime) {
            status = "completed";
          } else if (now >= new Date(rental.startTime) && now <= endTime) {
            status = "active";
          }
        }
        
        return rentalDate >= startDate && rentalDate <= endDate && status === 'completed';
      });
      
      const monthlySum = monthlyRentals.reduce((sum, rental) => sum + (rental.fullPrice || 0), 0);
      
      // Debug logging for first month
      if (index === 0) {
        console.log(`=== Debug for ${month} ${selectedYear} ===`);
        console.log('Total rentals:', rentals.length);
        console.log('Rentals in this month:', monthlyRentals.length);
        console.log('Sample rental:', rentals[0]);
        console.log('Monthly sum:', monthlySum);
        console.log('Date range:', startDate, 'to', endDate);
        
        // Check all rental dates
        if (rentals.length > 0) {
          console.log('All rental dates:');
          rentals.forEach((rental, idx) => {
            const now = new Date();
            const endTime = new Date(rental.endTime);
            let calculatedStatus = rental.status || "upcoming";
            if (calculatedStatus !== "cancelled" && calculatedStatus !== "completed") {
              if (now > endTime) {
                calculatedStatus = "completed";
              } else if (now >= new Date(rental.startTime) && now <= endTime) {
                calculatedStatus = "active";
              }
            }
            
            console.log(`Rental ${idx}:`, {
              rentDate: rental.rentDate,
              date: rental.date,
              createdAt: rental.createdAt,
              originalStatus: rental.status,
              calculatedStatus: calculatedStatus,
              fullPrice: rental.fullPrice,
              parsedDate: new Date(rental.rentDate || rental.date || rental.createdAt),
              endTime: endTime,
              isCompleted: calculatedStatus === 'completed'
            });
          });
        }
      }
      
      return monthlySum;
    });

    return {
      labels: months,
      datasets: [
        {
          label: 'Ground Bookings',
          data: monthlyRevenue,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Equipment Rentals',
          data: monthlyRentalRevenue,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
        }
      ]
    };
  };

  const chartData = generateChartData();

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            size: 12,
            family: 'Inter, sans-serif'
          }
        }
      },
      title: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: LKR ${context.parsed.y.toLocaleString()}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            size: 11,
            family: 'Inter, sans-serif'
          },
          color: '#64748b'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(226, 232, 240, 0.5)',
          drawBorder: false
        },
        ticks: {
          font: {
            size: 11,
            family: 'Inter, sans-serif'
          },
          color: '#64748b',
          callback: function(value) {
            return 'LKR ' + value.toLocaleString();
          }
        }
      }
    },
    elements: {
      point: {
        radius: 4,
        hoverRadius: 6,
        backgroundColor: 'white',
        borderWidth: 2
      },
      line: {
        borderWidth: 3
      }
    }
  };

  // Filter data based on search and status
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.from?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.venue?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const filteredRentals = rentals.filter(rental => {
    const matchesSearch = rental.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rental.equipment?.item?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || rental.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const generateFinancialReport = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text("Financial Report - LankaArena", 14, 22);
    
    // Date
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 32);
    
    // Financial Summary
    doc.setFontSize(16);
    doc.text("Financial Summary", 14, 45);
    
    doc.setFontSize(12);
    doc.text(`Total Ground Revenue: LKR ${totalRevenue.toLocaleString()}`, 14, 55);
    doc.text(`Total Rental Revenue: LKR ${totalRentalRevenue.toLocaleString()}`, 14, 65);
    doc.text(`Total Revenue: LKR ${(totalRevenue + totalRentalRevenue).toLocaleString()}`, 14, 75);
    doc.text(`Commission (${settings.commissionRate}%): LKR ${totalCommission.toLocaleString()}`, 14, 85);
    doc.text(`Platform Fee (${settings.platformFee}%): LKR ${totalPlatformFee.toLocaleString()}`, 14, 95);
    doc.text(`Pending Refunds: LKR ${pendingRefunds.toLocaleString()}`, 14, 105);
    
    // Bookings Table
    if (bookings.length > 0) {
      doc.setFontSize(14);
      doc.text("Recent Bookings", 14, 120);
      
      const columns = ["Booked By", "Amount", "Date", "Status"];
      const rows = bookings.slice(0, 10).map(booking => [
        booking.from?.name || "Unknown",
        `LKR ${booking.price}`,
        new Date(booking.date).toLocaleDateString(),
        booking.status
      ]);
      
  autoTable(doc, {
        startY: 125,
        head: [columns],
        body: rows,
  theme: "striped"
});
    }
    
    doc.save("Financial_Report.pdf");
  };

  if (loading) {
    return (
      <div>
        <Admin_nav />
        <div className="admin_finance_container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading financial data...</p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div>
      <Admin_nav />
      {additionalDetails && <Booking_additional onClose={() => setAdditionalDetails(false)} />}
      <ToastContainer />

      <div className='admin_finance_container' style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
        {/* Financial Overview Cards */}
        <div className='oversight'>
          <div className="oversight-header">
            <FontAwesomeIcon icon={faChartLine} className="header-icon" />
            Financial Overview
          </div>
          <div className="oversight-cards">
            <div className='cards revenue-card'>
                <div className="cardText">
                  <p>Total Revenue</p>
                <p>LKR {(totalRevenue + totalRentalRevenue).toLocaleString()}</p>
                <small>Ground: LKR {totalRevenue.toLocaleString()} | Rentals: LKR {totalRentalRevenue.toLocaleString()}</small>
                </div>
                <div className="cardIcon">
                <FontAwesomeIcon icon={faDollarSign} size="2x" />
              </div>
            </div>
            
            <div className='cards refund-card'>
                <div className="cardText">
                  <p>Pending Refunds</p>
                <p>LKR {pendingRefunds.toLocaleString()}</p>
                <small>{bookings.filter(b => b.status === 'cancelled').length} cancelled bookings</small>
                </div>
                <div className="cardIcon">
                <FontAwesomeIcon icon={faExclamationTriangle} size="2x" />
              </div>
            </div>
            
            <div className='cards commission-card'>
                <div className="cardText">
                  <p>Commission Rate</p>
                <p>{settings.commissionRate}%</p>
                <small>Earned: LKR {totalCommission.toLocaleString()}</small>
                </div>
                <div className="cardIcon">
                <FontAwesomeIcon icon={faCog} size="2x" />
              </div>
            </div>

            <div className='cards platform-card'>
              <div className="cardText">
                <p>Platform Fee</p>
                <p>{settings.platformFee}%</p>
                <small>Earned: LKR {totalPlatformFee.toLocaleString()}</small>
                </div>
              <div className="cardIcon">
                <FontAwesomeIcon icon={faChartLine} size="2x" />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Controls */}
        <div className='tables-nav'>
            <div className="searchBar">
            <FontAwesomeIcon icon={faSearch} className="search-icon" />
            <input 
              type="text" 
              placeholder='Search bookings, rentals, or users...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="filter-controls">
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="status-filter"
            >
              <option value="all">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
            </div>
          
            <div className="nav-btns">
            <button 
              className={activeTable === 'bookings' ? 'active' : ''}
              onClick={() => setActiveTable('bookings')}
            >
              Ground Bookings ({bookings.length})
            </button>
              <button
              className={activeTable === 'rentals' ? 'active' : ''}
              onClick={() => setActiveTable('rentals')}
            >
              Equipment Rentals ({rentals.length})
            </button>
            <button onClick={generateFinancialReport} className="export-btn">
              <FontAwesomeIcon icon={faFileExport} />
              Export Report
            </button>
            </div>
        </div>

        {/* Data Tables */}
        <div className='finance-tables'>
          {activeTable === 'bookings' && (
              <div className="tables">
              <div className="table-header">
                <div className="table-title">
                  <FontAwesomeIcon icon={faDollarSign} />
                  Ground Bookings
                </div>
                <div className="table-info">
                  <span className="record-count">{filteredBookings.length} records</span>
                  {filteredBookings.length !== bookings.length && (
                    <span className="filtered-info">(filtered from {bookings.length})</span>
                  )}
                </div>
              </div>
            <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Booked By</th>
                      <th>Venue</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Start Time</th>
                      <th>End Time</th>
                      <th>Payment Method</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>                
                  </thead>
                  <tbody>
                    {filteredBookings.length > 0 ? (
                      filteredBookings.map((booking) => {
                        const localDate = new Date(booking.date).toLocaleDateString();
                        const localStartTime = new Date(booking.startTime).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit', 
                          hour12: true 
                        });
                        const localEndTime = new Date(booking.endTime).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit', 
                          hour12: true 
                        });

                    return (
                      <tr key={booking._id}>
                            <td>{booking.from?.name || "Unknown"}</td>
                            <td>{booking.venue?.name || "Unknown"}</td>
                            <td>LKR {booking.price.toLocaleString()}</td>
                        <td>{localDate}</td>
                        <td>{localStartTime}</td>
                        <td>{localEndTime}</td>
                            <td className={`method-${booking.method}`}>{booking.method}</td>
                            <td>
                              <span className={`status-badge status-${booking.status}`}>
                                {booking.status}
                              </span>
                            </td>
                            <td>
                              <button 
                                onClick={() => setAdditionalDetails(true)} 
                                className='viewIcon'
                                title="View Details"
                              >
                                <FontAwesomeIcon icon={faEye} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                        <td colSpan="9" className="no-data">
                          <FontAwesomeIcon icon={faSearch} />
                          <div>
                            <p>No bookings found matching your criteria</p>
                            <small>Try adjusting your search or filter settings</small>
                          </div>
                    </td>
                  </tr>
                )}
              </tbody>
                </table>
            </div>
          </div>
          )}
          
          {activeTable === 'rentals' && (
            <div className="tables">
              <div className="table-header">
                <div className="table-title">
                  <FontAwesomeIcon icon={faCog} />
                  Equipment Rentals
                </div>
                <div className="table-info">
                  <span className="record-count">{filteredRentals.length} records</span>
                  {filteredRentals.length !== rentals.length && (
                    <span className="filtered-info">(filtered from {rentals.length})</span>
                  )}
                </div>
              </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Equipment</th>
                      <th>Rented By</th>
                    <th>Quantity</th>
                      <th>Total Price</th>
                    <th>Rent Date</th>
                    <th>Start Time</th>
                    <th>End Time</th>
                      <th>Status</th>
                    <th>Actions</th>
                  </tr>                  
                </thead>
                  <tbody>
                    {filteredRentals.length > 0 ? (
                      filteredRentals.map((rental) => {
                        const localDate = new Date(rental.rentDate).toLocaleDateString();
                        const localStartTime = new Date(rental.startTime).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit', 
                          hour12: true 
                        });
                        const localEndTime = new Date(rental.endTime).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit', 
                          hour12: true 
                        });

                        return (
                          <tr key={rental._id}>
                            <td>{rental.equipment?.item || "Unknown"}</td>
                            <td>{rental.user?.name || "Unknown"}</td>
                            <td>{rental.quantity}</td>
                            <td>LKR {rental.fullPrice.toLocaleString()}</td>
                            <td>{localDate}</td>
                            <td>{localStartTime}</td>
                            <td>{localEndTime}</td>
                            <td>
                              <span className={`status-badge status-${rental.status}`}>
                                {rental.status}
                              </span>
                            </td>
                            <td>
                              <button 
                                onClick={() => setAdditionalDetails(true)} 
                                className='viewIcon'
                                title="View Details"
                              >
                                <FontAwesomeIcon icon={faEye} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="9" className="no-data">
                          <FontAwesomeIcon icon={faSearch} />
                          <div>
                            <p>No rentals found matching your criteria</p>
                            <small>Try adjusting your search or filter settings</small>
                          </div>
                        </td>
                  </tr>
                    )}
                </tbody>
              </table>
            </div>
          </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className='revenue'>
          <div className="chart">
            <div className="chart-header">
              <div className="chart-title-section">
                <h3>Revenue Analytics</h3>
                <p>Monthly Revenue - {selectedYear}</p>
              </div>
              <div className="year-selector">
                <label htmlFor="year-select">Year:</label>
                <select 
                  id="year-select"
                  value={selectedYear} 
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="year-dropdown"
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
            </div>
            <div className="chart-container">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>
          
          <div className="quick-actions">
            <div className="quick-action-header">
              <FontAwesomeIcon icon={faCog} />
              <p>Quick Actions</p>
            </div>

            <div className="quick-action-btns">
              <button 
                className="action-btn commission-btn"
                onClick={() => setShowCommissionModal(true)}
              >
                <FontAwesomeIcon icon={faEdit} />
                <div className="button-text">
                  <span className="button-title">Adjust Commission</span>
                  <span className="button-subtitle">Current: {settings.commissionRate}%</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Commission Adjustment Modal */}
      {showCommissionModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Adjust Commission Settings</h3>
              <button 
                className="close-btn"
                onClick={() => setShowCommissionModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Commission Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(e.target.value)}
                  className="form-input"
                />
              </div>
              
              <div className="form-group">
                <label>Platform Fee (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={platformFee}
                  onChange={(e) => setPlatformFee(e.target.value)}
                  className="form-input"
                />
              </div>
              
              <div className="commission-preview">
                <h4>Revenue Impact Preview</h4>
                <p>Total Revenue: LKR {(totalRevenue + totalRentalRevenue).toLocaleString()}</p>
                <p>New Commission: LKR {((totalRevenue + totalRentalRevenue) * (commissionRate / 100)).toLocaleString()}</p>
                <p>New Platform Fee: LKR {((totalRevenue + totalRentalRevenue) * (platformFee / 100)).toLocaleString()}</p>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn-cancel"
                onClick={() => setShowCommissionModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn-save"
                onClick={updateSettings}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}