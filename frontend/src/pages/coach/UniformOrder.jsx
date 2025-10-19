import React, { useEffect, useState } from 'react';
import './styles/UniformOrders.css';
import { Link, useNavigate } from 'react-router-dom';
import Coach_sideBar from './Coach_sideBar';
import axios from 'axios'
import {ToastContainer,toast} from 'react-toastify'

export default function UniformOrders() {
  const [selectedTeam, setSelectedTeam] = useState('');
  const [frontPreview, setFrontPreview] = useState(null);
  const [backPreview, setBackPreview] = useState(null);
  const [quantities, setQuantities] = useState({});

  const [teams,setTeams] = useState([]);

  const [teamPlayers,setTeamPlayers] = useState([]);

  const navigate = useNavigate();

  useEffect(() =>{

    const fetchTeams = async()=>
    {
      try {
        
        const res = await axios.get('http://localhost:8080/api/coach/get-team',
          {
            withCredentials:true
          }
        )

        if(res.status === 200)
        {
          setTeams(res.data.data);
        }

      } catch (error) {
        if(error.response)
        {
          if(error.response.status === 400)
          {
            navigate('/log');
          }
          else if(error.response.status === 404)
          {
            toast(error.response.data.message,{autoClose:1500});
          }
          else if(error.response.status === 500)
          {
            toast(error.response.data.message,{autoClose:1500});
          }
        }
        }
    }

    fetchTeams();

  },[])

  const handleImageUpload = (event, type) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (type === 'front') {
          setFrontPreview(e.target.result);
        } else {
          setBackPreview(e.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
  if (!selectedTeam) return;

  const fetchPlayers = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/coach/get-team-players/${selectedTeam}`, {
        withCredentials: true
      });

      if (res.status === 200) {
        
        setTeamPlayers(prev => ({
          ...prev,
          [selectedTeam]: res.data.data
        }));
      }
    } catch (error) {
      console.error("Error fetching players:", error);
      if(error.response)
        {
          if(error.response.status === 400)
          {
            navigate('/log');
          }
          else if(error.response.status === 404)
          {
            toast(error.response.data.message,{autoClose:1500});
          }
          else if(error.response.status === 500)
          {
            toast(error.response.data.message,{autoClose:1500});
          }
        }
    }
  };

  fetchPlayers();
}, [selectedTeam]);


const handleSubmitOrder = () => {
  if (!selectedTeam) return toast("Select a team first");
  
  const frontFile = document.getElementById("frontUpload").files[0];
  const backFile = document.getElementById("backUpload").files[0];
  if (!frontFile || !backFile) return toast("Upload both images");

  const formData = new FormData();
  formData.append("teamId", selectedTeam);
  formData.append("teamName", teams.find(t => t._id === selectedTeam)?.name);
  formData.append("frontDesign", frontFile);
  formData.append("backDesign", backFile);

  const playersData = teamPlayers[selectedTeam].map((player, index) => ({
    playerId: player._id,
    playerName: player.name,
    jerseyNumber: player.jersey,
    size: document.querySelectorAll(".size-select")[index].value,
    sleeve: document.querySelectorAll(".sleeve-select")[index].value,
    quantity: document.querySelectorAll(".quantity-input")[index].value
  }));
  formData.append("players", JSON.stringify(playersData));

  // Open PDF in new tab to download
  const url = "http://localhost:8080/api/coach/uniform-order";
  const xhr = new XMLHttpRequest();
  xhr.open("POST", url, true);
  xhr.responseType = "blob";
  xhr.withCredentials = true;
  xhr.onload = function () {
    if (this.status === 200) {
      const blob = new Blob([this.response], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = `uniform_order_${Date.now()}.pdf`;
      link.click();
    }
  };
  xhr.send(formData);
};


  return (
    <div className="uniform-orders-wrapper">
      <Coach_sideBar/>
      <ToastContainer/>

      <div className='uniform-orders-container'>
        {/* Header Section */}
        <div className="uniform-orders-header">
          <div className="header-content">
            <div className="welcome-section">
              <h1 className="page-title">Uniform Orders</h1>
              <p className="page-subtitle">Design and order custom uniforms for your team</p>
            </div>
            <div className="header-actions">
              <button
                onClick={handleSubmitOrder}
                className="export-btn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7,10 12,15 17,10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Export PDF
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="uniform-orders-content">
          {/* Design Upload Section */}
          <div className="design-section">
            <div className="section-header">
              <div className="section-title">
                <div className="title-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                    <polyline points="3.27,6.96 12,12.01 20.73,6.96"/>
                    <line x1="12" y1="22.08" x2="12" y2="12"/>
                  </svg>
                </div>
                <h2>Jersey Design</h2>
              </div>
              <p className="section-description">Upload front and back designs for your team uniforms</p>
            </div>
            
            <div className="design-upload-grid">
              <div className="upload-card">
                <div 
                  className="upload-area" 
                  onClick={() => document.getElementById('frontUpload').click()}
                >
                  {frontPreview ? (
                    <div className="preview-container">
                      <img src={frontPreview} alt="Front design preview" className="preview-image" />
                      <div className="preview-overlay">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
                          <circle cx="12" cy="13" r="3"/>
                        </svg>
                        <span>Change Image</span>
                      </div>
                    </div>
                  ) : (
                    <div className="upload-placeholder">
                      <div className="upload-icon">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
                          <circle cx="12" cy="13" r="3"/>
                        </svg>
                      </div>
                      <h3>Front Design</h3>
                      <p>Click to upload front jersey design</p>
                      <span className="upload-hint">PNG, JPG up to 10MB</span>
                    </div>
                  )}
                </div>
                <input 
                  type="file" 
                  id="frontUpload" 
                  accept="image/*" 
                  style={{display: 'none'}} 
                  onChange={(e) => handleImageUpload(e, 'front')} 
                />
              </div>
              
              <div className="upload-card">
                <div 
                  className="upload-area" 
                  onClick={() => document.getElementById('backUpload').click()}
                >
                  {backPreview ? (
                    <div className="preview-container">
                      <img src={backPreview} alt="Back design preview" className="preview-image" />
                      <div className="preview-overlay">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
                          <circle cx="12" cy="13" r="3"/>
                        </svg>
                        <span>Change Image</span>
                      </div>
                    </div>
                  ) : (
                    <div className="upload-placeholder">
                      <div className="upload-icon">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
                          <circle cx="12" cy="13" r="3"/>
                        </svg>
                      </div>
                      <h3>Back Design</h3>
                      <p>Click to upload back jersey design</p>
                      <span className="upload-hint">PNG, JPG up to 10MB</span>
                    </div>
                  )}
                </div>
                <input 
                  type="file" 
                  id="backUpload" 
                  accept="image/*" 
                  style={{display: 'none'}} 
                  onChange={(e) => handleImageUpload(e, 'back')} 
                />
              </div>
            </div>
            
            <div className="team-selection">
              <div className="form-group">
                <label className="form-label">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                  Select Team
                </label>
                <div className="select-wrapper">
                  <select 
                    value={selectedTeam} 
                    onChange={(e) => setSelectedTeam(e.target.value)}
                    className="team-select"
                  >
                    <option value="">Choose a team...</option>
                    {teams.map(team => (
                      <option key={team._id} value={team._id}>{team.name}</option>
                    ))}
                  </select>
                  <div className="select-arrow">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6,9 12,15 18,9"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Players Section */}
          <div className="players-section">
            <div className="section-header">
              <div className="section-title">
                <div className="title-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </div>
                <h2>Player Sizes & Preferences</h2>
              </div>
              <p className="section-description">Configure uniform specifications for each team member</p>
            </div>
            
            <div className="players-container">
              {selectedTeam && teamPlayers[selectedTeam] ? (
                <div className="players-table-container">
                  <div className="table-header">
                    <div className="table-header-cell">Player</div>
                    <div className="table-header-cell">Jersey #</div>
                    <div className="table-header-cell">Size</div>
                    <div className="table-header-cell">Sleeve</div>
                    <div className="table-header-cell">Quantity</div>
                  </div>
                  
                  <div className="players-list">
                    {teamPlayers[selectedTeam].map((player, index) => (
                      <div key={player.id} className="player-row">
                        <div className="player-cell player-info">
                          <div className="player-avatar">
                            {player.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="player-details">
                            <span className="player-name">{player.name}</span>
                          </div>
                        </div>
                        
                        <div className="player-cell jersey-number">
                          <span className="jersey-badge">#{player.jersey}</span>
                        </div>
                        
                        <div className="player-cell size-selection">
                          <div className="form-group-small">
                            <select className="size-select">
                              <option value="">Size</option>
                              <option value="S">Small</option>
                              <option value="M">Medium</option>
                              <option value="L">Large</option>
                              <option value="XL">XL</option>
                              <option value="XXL">XXL</option>
                            </select>
                          </div>
                        </div>
                        
                        <div className="player-cell sleeve-selection">
                          <div className="form-group-small">
                            <select className="sleeve-select">
                              <option value="short">Short Sleeves</option>
                              <option value="long">Long Sleeves</option>
                            </select>
                          </div>
                        </div>
                        
                        <div className="player-cell quantity-selection">
                          <div className="quantity-controls">
                            <button className="quantity-btn minus" type="button">-</button>
                            <input 
                              type="number" 
                              min="1" 
                              max="5" 
                              defaultValue="1" 
                              className="quantity-input" 
                            />
                            <button className="quantity-btn plus" type="button">+</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </div>
                  <h3>No Team Selected</h3>
                  <p>Please select a team from the dropdown above to view and configure player uniforms.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}