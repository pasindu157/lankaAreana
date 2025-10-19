import React, { useEffect, useState, useCallback } from 'react'
import Admin_nav from './Admin_nav'
import './styles/all-user.css'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
    faPenToSquare, 
    faTrash, 
    faSearch, 
    faPlus, 
    faUser, 
    faRefresh,
    faFilter,
    faEye,
    faBan,
    faCheckCircle,
    faClock,
    faSpinner
} from '@fortawesome/free-solid-svg-icons'
import EditUser from './EditUser'
import { ToastContainer, toast } from 'react-toastify'

export default function All_users() {
    const [userData, setUserData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filterRole, setFilterRole] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('name');
    const [sortOrder, setSortOrder] = useState('asc');

    // Real-time data fetching with auto-refresh
    const fetchUsers = useCallback(async (showRefresh = false) => {
        try {
            if (showRefresh) setRefreshing(true);
            else setLoading(true);
            
            const res = await axios.get('http://localhost:8080/api/admin/all-users', {
                withCredentials: true
            });
            console.log('API Response:', res);
            console.log('Response data:', res.data);
            console.log('Users data:', res.data.data);
            
                if (res.status === 200) {
                    setUserData(res.data.data);
                console.log('User data set:', res.data.data);
                if (showRefresh) {
                    toast.success('Data refreshed successfully!', {
                        position: "top-right",
                        autoClose: 2000
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);
            toast.error(`Failed to fetch users data: ${error.response?.data?.msg || error.message}`, {
                position: "top-right",
                autoClose: 3000
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
        
        // Set up auto-refresh every 30 seconds
        const interval = setInterval(() => {
            fetchUsers(true);
        }, 30000);

        return () => clearInterval(interval);
    }, [fetchUsers]);

    const handleEdit = (user) => {
        setSelectedUser(user);
    };

    const handleSave = async (updatedData) => {
        try {
            await axios.put(`http://localhost:8080/api/admin/update-user/${selectedUser._id}`, updatedData, {
                withCredentials: true
            });
            setUserData(userData.map(user => 
                user._id === selectedUser._id ? { ...user, ...updatedData } : user
            ));
            setSelectedUser(null);
            toast.success('User updated successfully!', {
                position: "top-right",
                autoClose: 2000
            });
        } catch (error) {
            console.error('Error updating user:', error);
            toast.error('Failed to update user', {
                position: "top-right",
                autoClose: 3000
            });
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this user?")) {
            try {
                const res = await axios.delete(`http://localhost:8080/api/admin/delete-user/${id}`, {
                    withCredentials: true
                });
                setUserData(userData.filter(user => user._id !== id));

                if (res.status === 200) {
                    toast.success(res.data.message, {
                        position: "top-right",
                        autoClose: 2000
                    });
                }
            } catch (error) {
                if (error.response) {
                    if (error.response.status === 404) {
                        toast.error("User Not Found!", {
                            position: "top-right",
                            autoClose: 2000
                        });
                    }
                } else {
                    toast.error("Failed to delete user", {
                        position: "top-right",
                        autoClose: 2000
                    });
                }
            }
        }
    };

    const handleRefresh = () => {
        fetchUsers(true);
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'active':
                return <FontAwesomeIcon icon={faCheckCircle} className="admin-au-status-icon admin-au-active" />;
            case 'pending':
                return <FontAwesomeIcon icon={faClock} className="admin-au-status-icon admin-au-pending" />;
            case 'banned':
                return <FontAwesomeIcon icon={faBan} className="admin-au-status-icon admin-au-banned" />;
            default:
                return <FontAwesomeIcon icon={faUser} className="admin-au-status-icon admin-au-default" />;
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'active':
                return 'admin-au-status-badge admin-au-active';
            case 'pending':
                return 'admin-au-status-badge admin-au-pending';
            case 'banned':
                return 'admin-au-status-badge admin-au-banned';
            default:
                return 'admin-au-status-badge admin-au-default';
        }
    };

    // Debug userData
    console.log('Current userData state:', userData);
    console.log('UserData length:', userData.length);

    // Enhanced filtering and sorting
    const filteredAndSortedUsers = userData
        .filter(user => {
            const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                user.mobile.includes(searchTerm);
            
            const matchesRole = filterRole === 'all' || user.role === filterRole;
            const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
            
            return matchesSearch && matchesRole && matchesStatus;
        })
        .sort((a, b) => {
            let aValue = a[sortBy];
            let bValue = b[sortBy];
            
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

    const handleSort = (column) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(column);
            setSortOrder('asc');
        }
    };

    const getSortIcon = (column) => {
        if (sortBy !== column) return null;
        return sortOrder === 'asc' ? '↑' : '↓';
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', minHeight: '100vh' }}>
                <Admin_nav />
                <div style={{ 
                    marginLeft: '250px', 
                    width: 'calc(100% - 250px)', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    minHeight: '100vh',
                    color: '#64748b',
                    padding: '2rem'
                }}>
                    <FontAwesomeIcon icon={faSpinner} className="admin-au-loading-spinner" />
                    <p>Loading users...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-au-modern-admin-container">
            <Admin_nav />
            <div className="admin-au-users-dashboard">
                <ToastContainer />
                
                {/* Header Section */}
                <div className="admin-au-dashboard-header">
                    <div className="admin-au-header-content">
                        <div className="admin-au-title-section">
                            <h1>User Management</h1>
                            <p>Manage and monitor all system users</p>
                        </div>
                        <div className="admin-au-header-actions">
                            <button 
                                className="admin-au-refresh-btn" 
                                onClick={handleRefresh}
                                disabled={refreshing}
                            >
                                <FontAwesomeIcon 
                                    icon={faRefresh} 
                                    className={refreshing ? 'admin-au-spinning' : ''} 
                                />
                                {refreshing ? 'Refreshing...' : 'Refresh'}
                            </button>
                            <Link to='/add-users' className="admin-au-add-user-btn">
                                <FontAwesomeIcon icon={faPlus} />
                                Add New User
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Filters and Search Section */}
                <div className="admin-au-filters-section">
                    <div className="admin-au-search-container">
                        <div className="admin-au-search-input-wrapper">
                            <FontAwesomeIcon icon={faSearch} className="admin-au-search-icon" />
                        <input
                            type="text"
                                placeholder="Search users by name, email, or mobile..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                                className="admin-au-search-input"
                        />
                        </div>
                    </div>

                    <div className="admin-au-filter-controls">
                        <div className="admin-au-filter-group">
                            <label>Role:</label>
                            <select 
                                value={filterRole} 
                                onChange={(e) => setFilterRole(e.target.value)}
                                className="admin-au-filter-select"
                            >
                                <option value="all">All Roles</option>
                                <option value="admin">Admin</option>
                                <option value="player">Player</option>
                                <option value="coach">Coach</option>
                                <option value="ground_manager">Ground Manager</option>
                                <option value="operation_manager">Operation Manager</option>
                            </select>
                        </div>
                        
                        <div className="admin-au-filter-group">
                            <label>Status:</label>
                            <select 
                                value={filterStatus} 
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="admin-au-filter-select"
                            >
                                <option value="all">All Status</option>
                                <option value="active">Active</option>
                                <option value="pending">Pending</option>
                                <option value="banned">Banned</option>
                            </select>
                        </div>
                    </div>
                    </div>

                {/* Stats Cards */}
                <div className="admin-au-stats-cards">
                    <div className="admin-au-stat-card">
                        <div className="admin-au-stat-icon">
                            <FontAwesomeIcon icon={faUser} />
                        </div>
                        <div className="admin-au-stat-content">
                            <h3>{userData.length}</h3>
                            <p>Total Users</p>
                        </div>
                    </div>
                    <div className="admin-au-stat-card">
                        <div className="stat-icon active">
                            <FontAwesomeIcon icon={faCheckCircle} />
                        </div>
                        <div className="admin-au-stat-content">
                            <h3>{userData.filter(u => u.status === 'active').length}</h3>
                            <p>Active Users</p>
                        </div>
                    </div>
                    <div className="admin-au-stat-card">
                        <div className="stat-icon pending">
                            <FontAwesomeIcon icon={faClock} />
                        </div>
                        <div className="admin-au-stat-content">
                            <h3>{userData.filter(u => u.status === 'pending').length}</h3>
                            <p>Pending Users</p>
                        </div>
                    </div>
                    <div className="admin-au-stat-card">
                        <div className="stat-icon banned">
                            <FontAwesomeIcon icon={faBan} />
                        </div>
                        <div className="admin-au-stat-content">
                            <h3>{userData.filter(u => u.status === 'banned').length}</h3>
                            <p>Banned Users</p>
                        </div>
                    </div>
                </div>

                {/* Users Table */}
                <div className="admin-au-table-container">
                    <div className="admin-au-table-header">
                        <h3>Users List ({filteredAndSortedUsers.length} users)</h3>
                    </div>
                    
                    <div className="admin-au-table-wrapper">
                        <table className="admin-au-users-table">
                            <thead>
                                <tr>
                                    <th onClick={() => handleSort('name')} className="admin-au-sortable">
                                        Name {getSortIcon('name')}
                                    </th>
                                    <th onClick={() => handleSort('email')} className="admin-au-sortable">
                                        Email {getSortIcon('email')}
                                    </th>
                                    <th onClick={() => handleSort('mobile')} className="admin-au-sortable">
                                        Mobile {getSortIcon('mobile')}
                                    </th>
                                    <th onClick={() => handleSort('role')} className="admin-au-sortable">
                                        Role {getSortIcon('role')}
                                    </th>
                                    <th onClick={() => handleSort('SP_type')} className="admin-au-sortable">
                                        User Type {getSortIcon('SP_type')}
                                    </th>
                                    <th onClick={() => handleSort('status')} className="admin-au-sortable">
                                        Status {getSortIcon('status')}
                                    </th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredAndSortedUsers.length > 0 ? (
                                    filteredAndSortedUsers.map((user) => (
                                        <tr key={user._id} className="admin-au-user-row">
                                            <td className="admin-au-user-name">
                                                <div className="admin-au-user-info">
                                                    <div className="admin-au-user-avatar">
                                                        <FontAwesomeIcon icon={faUser} />
                                                    </div>
                                                    <span>{user.name}</span>
                                                </div>
                                            </td>
                                            <td className="admin-au-user-email">{user.email}</td>
                                            <td className="admin-au-user-mobile">{user.mobile}</td>
                                            <td className="admin-au-user-role">
                                                <span className="admin-au-role-badge">{user.role}</span>
                                            </td>
                                            <td className="admin-au-user-type">{user.SP_type || 'N/A'}</td>
                                            <td className="admin-au-user-status">
                                                <span className={getStatusClass(user.status)}>
                                                    {getStatusIcon(user.status)}
                                                    {user.status}
                                                </span>
                                            </td>
                                            <td className="admin-au-user-actions">
                                                <button 
                                                    className="admin-au-action-btn admin-au-view-btn" 
                                                    title="View Details"
                                                >
                                                    <FontAwesomeIcon icon={faEye} />
                                                </button>
                                                <button 
                                                    className="admin-au-action-btn admin-au-edit-btn" 
                                                    onClick={() => handleEdit(user)}
                                                    title="Edit User"
                                                >
                                                    <FontAwesomeIcon icon={faPenToSquare} />
                                                </button>
                                                <button 
                                                    className="admin-au-action-btn admin-au-delete-btn" 
                                                    onClick={() => handleDelete(user._id)}
                                                    title="Delete User"
                                                >
                                                    <FontAwesomeIcon icon={faTrash} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr className="admin-au-no-data-row">
                                        <td colSpan="7" className="admin-au-no-data">
                                            <div className="admin-au-no-data-content">
                                                <FontAwesomeIcon icon={faUser} className="admin-au-no-data-icon" />
                                                <h3>No users found</h3>
                                                <p>Try adjusting your search or filter criteria</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {selectedUser && (
                <EditUser
                    user={selectedUser}
                    onClose={() => setSelectedUser(null)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
}
