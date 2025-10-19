import React from 'react'
import {Link, useNavigate} from 'react-router-dom'
import dashboard from '../../images/dashboard.png'
import settings from '../../images/settings.png'
import worker01 from '../../images/worker01.jpg'
import logout2 from '../../images/logout2.png'
import user_02 from '../../images/user_02.png'
import contents from '../../images/contents.png'
import venue from '../../images/venue.png'
import security from '../../images/security.png'
import notification from '../../images/notification.png'
import money from '../../images/money.png'
import axios from 'axios'
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome'
import {faRightFromBracket} from '@fortawesome/free-solid-svg-icons'

export default function Admin_nav() {

    const navigate = useNavigate();

    const handleLogout = async () => {
        // Show confirmation dialog
        const confirmLogout = window.confirm('Are you sure you want to logout?');
        if (!confirmLogout) {
            return;
        }

        try {
            console.log('Attempting logout...');
            const res = await axios.post('http://localhost:8080/api/admin/logout', {}, { 
                withCredentials: true 
            });
            
            console.log('Logout response:', res.data);
            
            if (res.data.success) {
                // Clear any local storage or session data
                localStorage.clear();
                sessionStorage.clear();
                
                // Show success message
                alert('Logged out successfully!');
                
                // Redirect to login page
                navigate('/log');
            } else {
                alert('Logout failed: ' + (res.data.message || 'Unknown error'));
            }
        } catch (err) {
            console.error('Logout failed:', err);
            
            // Even if the server request fails, clear local data and redirect
            localStorage.clear();
            sessionStorage.clear();
            
            if (err.response) {
                // Server responded with error status
                alert('Logout failed: ' + (err.response.data?.message || 'Server error'));
            } else if (err.request) {
                // Request was made but no response received
                alert('Logout failed: Unable to connect to server. You have been logged out locally.');
            } else {
                // Something else happened
                alert('Logout failed: ' + err.message);
            }
            
            // Still redirect to login page even if logout request failed
            navigate('/log');
        }
    };

  return (
    <div>
      <div className="opm-sidebar">
        <div className="opm-sidebar-header">
            <p>LankaArena</p>
            <p>Admin</p>
        </div>
        <div className="opm-sidebar-links">
            <div className="opm-link">
                
                <Link to='/admin' className='opm-linkText'>
                    <img src={dashboard} alt="" />
                    Dashboard
                </Link>
            </div>

            <div className="opm-link">
                
                <Link to='/all-users' className='opm-linkText'>
                    <img src={user_02} alt='home'/>
                    User Management
                </Link>
            </div>

            <div className="opm-link">
                
                <Link to="/admin-finance" className='opm-linkText'>
                    <img src={money} alt='home'/>
                    Financial & payments
                </Link>
            </div>
            <div className="opm-link">
                
                <Link to="/admin-payments" className='opm-linkText'>
                    <img src={money} alt='payment'/>
                    Admin Payments
                </Link>
            </div>
            <div className="opm-link">
                
                <Link to='/admin-venue-oversight' className='opm-linkText'>
                    <img src={venue} alt='home'/>
                    Venue & Service Oversight
                </Link>
            </div>

            <div className="opm-link">
                
                <Link to='/admin-security' className='opm-linkText'>
                    <img src={security} alt='home'/>
                    System Security
                </Link>
            </div>

            <div className="opm-link">
                
                <Link className='opm-linkText'>
                    <img src={settings} alt="" />
                    System settings
                </Link>
            </div>


        </div>
        <div className="opm-sidebar-footer">
            <div className="footer-profile-icon">
                <img src={worker01} alt="" />
            </div>
            
            <button
                onClick={handleLogout}
                className="logout-btn"
                title="Logout"
                style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '4px',
                    transition: 'background-color 0.2s ease'
                }}
                onMouseEnter={(e) => {
                    e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                }}
            >
                <FontAwesomeIcon 
                    icon={faRightFromBracket} 
                    style={{
                        color: "#00ffb7ff",
                        fontSize: '18px'
                    }} 
                />
            </button>
            
        </div>
      </div>
    </div>
  )
}
