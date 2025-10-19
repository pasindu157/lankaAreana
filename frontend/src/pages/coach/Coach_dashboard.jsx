import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Coach_sideBar from './Coach_sideBar'
import './styles/coach_dashboard.css'
import sessions from '../../images/sessions.png'
import managers from '../../images/managers.png'
import jersey from '../../images/jersey.png'
import trophy from '../../images/trophy.png'
import quickAction from '../../images/quickAction.png'
import invoice from '../../images/invoice.png'
import attendance from '../../images/attendance.png'

console.log('=== FILE LOADED ===');
console.log('Coach_dashboard.jsx file has been loaded');

export default function Coach_dashboard() {
  console.log('=== COMPONENT LOADING ===');
  console.log('Coach_dashboard component is rendering');
  
  const [dashboardData, setDashboardData] = useState({
    activePlayers: 0,
    upcomingSessions: 0,
    matchesWon: 0,
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  console.log('=== STATE INITIALIZED ===');
  console.log('Initial dashboardData:', dashboardData);
  console.log('Initial loading:', loading);

  useEffect(() => {
    console.log('=== useEffect TRIGGERED ===');
    console.log('About to call fetchDashboardData');
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    console.log('=== FRONTEND: Starting fetchDashboardData ===');
    
    try {
      console.log('=== FRONTEND: About to make API call ===');
      
      const response = await fetch('http://localhost:8080/api/coach/dashboard-data', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('=== FRONTEND: API call completed ===');
      console.log('Response status:', response.status);

      if (response.ok) {
        console.log('=== FRONTEND: Response is OK ===');
        const data = await response.json();
        console.log('=== FRONTEND: Data parsed ===');
        console.log('Received data:', data);
        
        if (data && data.data) {
          console.log('=== FRONTEND: Setting dashboard data ===');
          setDashboardData(data.data);
        } else {
          console.log('=== FRONTEND: No data field in response ===');
          setDashboardData({
            activePlayers: 0,
            upcomingSessions: 0,
            matchesWon: 0,
            recentActivities: []
          });
        }
      } else {
        console.log('=== FRONTEND: Response not OK ===');
        console.log('Status:', response.status);
      }
    } catch (error) {
      console.log('=== FRONTEND: Error occurred ===');
      console.log('Error:', error);
    }
    
    console.log('=== FRONTEND: Setting loading to false ===');
    setLoading(false);
  };

  const handleCreateSession = () => {
    navigate('/coach-schedule-sessions');
  };

  const handleAddPlayer = () => {
    navigate('/coach-add-player');
  };

  // const testAPI = async () => {
  //   try {
  //     console.log('=== TESTING API CONNECTION ===');
  //     const response = await fetch('http://localhost:8080/api/coach/test', {
  //       method: 'GET',
  //       credentials: 'include',
  //     });
  //     console.log('Test response status:', response.status);
  //     const data = await response.json();
  //     console.log('Test response data:', data);
  //     alert('Test API response: ' + JSON.stringify(data));
  //   } catch (error) {
  //     console.error('Test API error:', error);
  //     alert('Test API error: ' + error.message);
  //   }
  // };


  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    
    try {
      // If it's already a string, try to parse it
      if (typeof timeString === 'string') {
        // Check if it's already in a readable format
        if (timeString.includes('AM') || timeString.includes('PM')) {
          return timeString;
        }
        // Try to parse as date
        const date = new Date(timeString);
        if (!isNaN(date.getTime())) {
          return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          });
        }
        return timeString;
      }
      
      // If it's a Date object
      if (timeString instanceof Date) {
        return timeString.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
      }
      
      return 'N/A';
    } catch (error) {
      console.error('Error formatting time:', error);
      return 'N/A';
    }
  };

  return (
    <div className="coach-dashboard-wrapper">
      <Coach_sideBar/>
      <div className='coach-dashboard-container'>
        {/* Header Section */}
        <div className="coach-dashboard-header">
          <div className="header-content">
            <div className="welcome-section">
              <h1 className="dashboard-title">Coach Dashboard</h1>
              <p className="dashboard-subtitle">Welcome back! Here's what's happening with your team.</p>
            </div>
            <div className="header-actions">
              <div className="current-time">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards Section */}
        <div className="stats-section">
          <div className="stats-grid">
            <div className="stat-card stat-card-primary">
              <div className="stat-icon">
                <img src={jersey} alt="Players" />
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{loading ? '...' : dashboardData.activePlayers}</h3>
                <p className="stat-label">Active Players</p>
                <div className="stat-trend">
                  <span className="trend-indicator">↗</span>
                  <span className="trend-text">Team growing</span>
                </div>
              </div>
            </div>

            <div className="stat-card stat-card-secondary">
              <div className="stat-icon">
                <img src={sessions} alt="Sessions" />
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{loading ? '...' : dashboardData.upcomingSessions}</h3>
                <p className="stat-label">Upcoming Sessions</p>
                <div className="stat-trend">
                  <span className="trend-indicator">📅</span>
                  <span className="trend-text">This week</span>
                </div>
              </div>
            </div>

            <div className="stat-card stat-card-success">
              <div className="stat-icon">
                <img src={trophy} alt="Trophy" />
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{loading ? '...' : dashboardData.matchesWon}</h3>
                <p className="stat-label">Matches Won</p>
                <div className="stat-trend">
                  <span className="trend-indicator">🏆</span>
                  <span className="trend-text">Great job!</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content Grid */}
        <div className="main-content-grid">
          {/* Recent Activities Section */}
          <div className="recent-activities-section">
            <div className="section-header">
              <div className="section-title">
                <img src={attendance} alt="Activities" />
                <h2>Recent Activities</h2>
              </div>
              <div className="section-subtitle">Latest updates from your coaching sessions</div>
            </div>

            <div className="activities-container">
              {loading ? (
                <div className="activity-card loading-card">
                  <div className="activity-skeleton">
                    <div className="skeleton-icon"></div>
                    <div className="skeleton-content">
                      <div className="skeleton-line"></div>
                      <div className="skeleton-line short"></div>
                    </div>
                  </div>
                </div>
              ) : dashboardData.recentActivities.length > 0 ? (
                dashboardData.recentActivities.map((activity, index) => (
                  <div key={index} className="activity-card">
                    <div className="activity-icon">
                      <img src={activity.type === 'session' ? managers : trophy} alt="" />
                    </div>
                    <div className="activity-content">
                      <h4 className="activity-title">{activity.title}</h4>
                      <p className="activity-description">{activity.description}</p>
                      <div className="activity-meta">
                        <span className="activity-date">{formatDate(activity.date)}</span>
                        <span className="activity-time">{formatTime(activity.time)}</span>
                      </div>
                    </div>
                    <div className="activity-status">
                      <div className="status-dot"></div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="activity-card empty-state">
                  <div className="empty-icon">
                    <img src={managers} alt="" />
                  </div>
                  <div className="empty-content">
                    <h4>No recent activities</h4>
                    <p>Start by creating sessions or scheduling matches to see activity updates here.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Quick Actions Section */}
          <div className="quick-actions-section">
            <div className="section-header">
              <div className="section-title">
                <img src={quickAction} alt="Quick Actions" />
                <h2>Quick Actions</h2>
              </div>
              <div className="section-subtitle">Common tasks and shortcuts</div>
            </div>

            <div className="quick-actions-grid">
              <button className="quick-action-btn primary-action" onClick={handleCreateSession}>
                <div className="action-icon">
                  <img src={sessions} alt="Sessions" />
                </div>
                <div className="action-content">
                  <h4>Create Session Plan</h4>
                  <p>Schedule new training sessions</p>
                </div>
                <div className="action-arrow">→</div>
              </button>

              <button className="quick-action-btn secondary-action" onClick={handleAddPlayer}>
                <div className="action-icon">
                  <img src={managers} alt="Players" />
                </div>
                <div className="action-content">
                  <h4>Add Team Player</h4>
                  <p>Register new team members</p>
                </div>
                <div className="action-arrow">→</div>
              </button>

              <button className="quick-action-btn tertiary-action">
                <div className="action-icon">
                  <img src={invoice} alt="Reports" />
                </div>
                <div className="action-content">
                  <h4>View Reports</h4>
                  <p>Check team performance</p>
                </div>
                <div className="action-arrow">→</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
