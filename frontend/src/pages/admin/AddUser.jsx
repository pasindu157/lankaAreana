import React, { useState } from 'react'
import Admin_nav from './Admin_nav'
import './styles/addUser.css'
import axios from 'axios'
import { ToastContainer, toast } from 'react-toastify'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
    faUser, 
    faEnvelope, 
    faPhone, 
    faLock, 
    faUserTag, 
    faCog, 
    faCheckCircle,
    faExclamationTriangle,
    faPlus,
    faArrowLeft
} from '@fortawesome/free-solid-svg-icons'
import { Link } from 'react-router-dom'

export default function AddUser() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('');
    const [SP_type, setSP_type] = useState('');
    const [status, setStatus] = useState('');
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Validation functions
    const validateName = (name) => {
        if (!name.trim()) return 'Name is required';
        if (name.length < 2) return 'Name must be at least 2 characters long';
        if (name.length > 50) return 'Name must be less than 50 characters';
        if (!/^[a-zA-Z\s]+$/.test(name)) return 'Name can only contain letters and spaces';
        return '';
    };

    const validateEmail = (email) => {
        if (!email) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) return 'Please enter a valid email address';
        return '';
    };

    const validateMobile = (mobile) => {
        if (!mobile) return 'Mobile number is required';
        if (mobile.length !== 10) return 'Mobile number must be 10 digits';
        if (!/^\d+$/.test(mobile)) return 'Mobile number can only contain digits';
        return '';
    };

    const validatePassword = (password) => {
        if (!password) return 'Password is required';
        if (password.length < 6) return 'Password must be at least 6 characters long';
        if (password.length > 20) return 'Password must be less than 20 characters';
        if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
            return 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
        }
        return '';
    };

    const validateRole = (role) => {
        if (!role) return 'User type is required';
        return '';
    };

    const validateSPType = (SP_type, role) => {
        if (role === 'service_provider' && !SP_type) {
            return 'Service provider type is required';
        }
        return '';
    };

    const validateStatus = (status) => {
        if (!status) return 'Status is required';
        return '';
    };

    const validateForm = () => {
        const newErrors = {
            name: validateName(name),
            email: validateEmail(email),
            mobile: validateMobile(mobile),
            password: validatePassword(password),
            role: validateRole(role),
            SP_type: validateSPType(SP_type, role),
            status: validateStatus(status)
        };

        setErrors(newErrors);
        return !Object.values(newErrors).some(error => error !== '');
    };

    const handleInputChange = (setter, field, value) => {
        setter(value);
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate form before submission
        if (!validateForm()) {
            toast.error('Please fix the validation errors', {
                position: 'top-right',
                autoClose: 3000
            });
            return;
        }

        setIsSubmitting(true);

        try {
            const res = await axios.post('http://localhost:8080/api/admin/admin-add-users', {
                name: name.trim(),
                email: email.trim(),
                mobile,
                password,
                role,
                SP_type,
                status
            }, {
                withCredentials: true
            });

            if (res.status === 200) {
                toast.success(res.data.msg, {
                    position: 'top-right',
                    autoClose: 2000
                });
                
                // Reset form after successful submission
                setName('');
                setEmail('');
                setMobile('');
                setPassword('');
                setRole('');
                setSP_type('');
                setStatus('');
                setErrors({});
            }

        } catch (error) {
            console.error('Error adding user:', error);
            if (error.response) {
                if (error.response.status === 400 || error.response.status === 401) {
                    toast.error('Account Already Exists!', {
                        position: 'top-right',
                        autoClose: 3000
                    });
                } else if (error.response.status === 500) {
                    toast.error('Something Went Wrong!', {
                        position: 'top-right',
                        autoClose: 3000
                    });
                }
            } else {
                toast.error('Network error. Please try again.', {
                    position: 'top-right',
                    autoClose: 3000
                });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const toggleConditionalFields = () => {
        const role = document.getElementById('role').value;
        const spTypeField = document.getElementById('spTypeField');
        
        spTypeField.style.display = 'none';
        document.getElementById('sp_type').required = false;
        
        if (role === 'service_provider') {
            spTypeField.style.display = 'block';
            document.getElementById('sp_type').required = true;
        }
    };

    const getFieldIcon = (fieldName) => {
        switch (fieldName) {
            case 'name': return faUser;
            case 'email': return faEnvelope;
            case 'mobile': return faPhone;
            case 'password': return faLock;
            case 'role': return faUserTag;
            case 'status': return faCheckCircle;
            default: return faCog;
        }
    };

    return (
        <div className="modern-add-user-container">
            <Admin_nav />
            <ToastContainer />

            <div className="add-user-dashboard">
                {/* Header Section */}
                <div className="dashboard-header">
                    <div className="header-content">
                        <div className="title-section">
                            <Link to="/all-users" className="back-btn">
                                <FontAwesomeIcon icon={faArrowLeft} />
                                Back to Users
                            </Link>
                            <h1>Add New User</h1>
                            <p>Create a new user account with appropriate permissions</p>
                        </div>
                        <div className="header-icon">
                            <FontAwesomeIcon icon={faPlus} />
                        </div>
                    </div>
                </div>

                {/* Form Section */}
                <div className="form-container">
                    <div className="form-card">
                        <div className="form-header">
                            <h2>User Information</h2>
                            <p>Fill in the details to create a new user account</p>
                        </div>

                        <form onSubmit={handleSubmit} className="modern-form">
                            <div className="form-grid">
                                {/* Name Field */}
                                <div className="form-group">
                                    <label htmlFor="name" className="form-label">
                                        <FontAwesomeIcon icon={getFieldIcon('name')} className="label-icon" />
                                        Full Name *
                                    </label>
                                    <input 
                                        type="text" 
                                        id="name" 
                                        name="name" 
                                        value={name}
                                        onChange={(e) => handleInputChange(setName, 'name', e.target.value)} 
                                        required 
                                        placeholder="Enter full name" 
                                        className={`form-input ${errors.name ? 'error' : ''}`}
                                    />
                                    {errors.name && (
                                        <div className="error-message">
                                            <FontAwesomeIcon icon={faExclamationTriangle} />
                                            {errors.name}
                                        </div>
                                    )}
                                </div>

                                {/* Email Field */}
                                <div className="form-group">
                                    <label htmlFor="email" className="form-label">
                                        <FontAwesomeIcon icon={getFieldIcon('email')} className="label-icon" />
                                        Email Address *
                                    </label>
                                    <input 
                                        type="email" 
                                        id="email" 
                                        name="email" 
                                        value={email}
                                        onChange={(e) => handleInputChange(setEmail, 'email', e.target.value)} 
                                        required 
                                        placeholder="Enter email address" 
                                        className={`form-input ${errors.email ? 'error' : ''}`}
                                    />
                                    {errors.email && (
                                        <div className="error-message">
                                            <FontAwesomeIcon icon={faExclamationTriangle} />
                                            {errors.email}
                                        </div>
                                    )}
                                </div>

                                {/* Mobile Field */}
                                <div className="form-group">
                                    <label htmlFor="mobile" className="form-label">
                                        <FontAwesomeIcon icon={getFieldIcon('mobile')} className="label-icon" />
                                        Mobile Number *
                                    </label>
                                    <input 
                                        type="tel" 
                                        id="mobile" 
                                        name="mobile" 
                                        value={mobile}
                                        onChange={(e) => handleInputChange(setMobile, 'mobile', e.target.value)} 
                                        required 
                                        placeholder="Enter 10-digit mobile number" 
                                        className={`form-input ${errors.mobile ? 'error' : ''}`}
                                        maxLength="10"
                                    />
                                    {errors.mobile && (
                                        <div className="error-message">
                                            <FontAwesomeIcon icon={faExclamationTriangle} />
                                            {errors.mobile}
                                        </div>
                                    )}
                                </div>

                                {/* Password Field */}
                                <div className="form-group">
                                    <label htmlFor="password" className="form-label">
                                        <FontAwesomeIcon icon={getFieldIcon('password')} className="label-icon" />
                                        Password *
                                    </label>
                                    <input 
                                        type="password" 
                                        id="password" 
                                        name="password" 
                                        value={password}
                                        onChange={(e) => handleInputChange(setPassword, 'password', e.target.value)} 
                                        required 
                                        placeholder="Create a secure password" 
                                        className={`form-input ${errors.password ? 'error' : ''}`}
                                    />
                                    {errors.password && (
                                        <div className="error-message">
                                            <FontAwesomeIcon icon={faExclamationTriangle} />
                                            {errors.password}
                                        </div>
                                    )}
                                </div>

                                {/* Role Field */}
                                <div className="form-group full-width">
                                    <label htmlFor="role" className="form-label">
                                        <FontAwesomeIcon icon={getFieldIcon('role')} className="label-icon" />
                                        User Type *
                                    </label>
                                    <select 
                                        id="role" 
                                        name="role" 
                                        required 
                                        value={role} 
                                        onChange={(e) => {
                                            setRole(e.target.value); 
                                            handleInputChange(setRole, 'role', e.target.value);
                                            toggleConditionalFields();
                                        }}
                                        className={`form-select ${errors.role ? 'error' : ''}`}
                                    >
                                        <option value="" disabled>Select a user type</option>
                                        <option value="player">Player</option>
                                        <option value="service_provider">Service Provider</option>
                                        <option value="operation_manager">Operation Manager</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                    {errors.role && (
                                        <div className="error-message">
                                            <FontAwesomeIcon icon={faExclamationTriangle} />
                                            {errors.role}
                                        </div>
                                    )}
                                </div>

                                {/* Service Provider Type Field */}
                                <div id="spTypeField" className="conditional-field full-width">
                                    <div className="form-group">
                                        <label htmlFor="sp_type" className="form-label">
                                            <FontAwesomeIcon icon={faCog} className="label-icon" />
                                            Service Provider Type *
                                        </label>
                                        <select 
                                            id="sp_type" 
                                            name="sp_type" 
                                            value={SP_type} 
                                            onChange={(e) => handleInputChange(setSP_type, 'SP_type', e.target.value)}
                                            className={`form-select ${errors.SP_type ? 'error' : ''}`}
                                        >
                                            <option value="" disabled>Select service provider type</option>
                                            <option value="coach">Coach</option>
                                            <option value="venue_owner">Venue Owner</option>
                                        </select>
                                        {errors.SP_type && (
                                            <div className="error-message">
                                                <FontAwesomeIcon icon={faExclamationTriangle} />
                                                {errors.SP_type}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Status Field */}
                                <div className="form-group full-width">
                                    <label htmlFor="status" className="form-label">
                                        <FontAwesomeIcon icon={getFieldIcon('status')} className="label-icon" />
                                        Account Status *
                                    </label>
                                    <select 
                                        id="status" 
                                        name="status" 
                                        value={status} 
                                        onChange={(e) => handleInputChange(setStatus, 'status', e.target.value)} 
                                        required
                                        className={`form-select ${errors.status ? 'error' : ''}`}
                                    >
                                        <option value="" disabled>Select account status</option>
                                        <option value="active">Active</option>
                                        <option value="pending">Pending</option>
                                        <option value="banned">Banned</option>
                                    </select>
                                    {errors.status && (
                                        <div className="error-message">
                                            <FontAwesomeIcon icon={faExclamationTriangle} />
                                            {errors.status}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="form-actions">
                                <button 
                                    type="submit" 
                                    className="submit-btn"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <FontAwesomeIcon icon={faCog} className="spinning" />
                                            Creating User...
                                        </>
                                    ) : (
                                        <>
                                            <FontAwesomeIcon icon={faPlus} />
                                            Create User
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}