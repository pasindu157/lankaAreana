import React, { useState } from 'react';
import axios from 'axios';

export default function CommissionTest() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const testCommissionDetails = async () => {
    try {
      setLoading(true);
      setResult('Testing commission details...');
      
      const response = await axios.get('http://localhost:8080/api/ground-manager/commission/details', {
        withCredentials: true
      });
      
      setResult(JSON.stringify(response.data, null, 2));
    } catch (error) {
      setResult(`Error: ${error.response?.data?.message || error.message}\n\nFull error: ${JSON.stringify(error.response?.data, null, 2)}`);
    } finally {
      setLoading(false);
    }
  };

  const testSession = async () => {
    try {
      setLoading(true);
      setResult('Testing session...');
      
      const response = await axios.get('http://localhost:8080/api/ground-manager/profile', {
        withCredentials: true
      });
      
      setResult(JSON.stringify(response.data, null, 2));
    } catch (error) {
      setResult(`Error: ${error.response?.data?.message || error.message}\n\nFull error: ${JSON.stringify(error.response?.data, null, 2)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>Commission Test Page</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={testSession}
          disabled={loading}
          style={{ 
            padding: '10px 20px', 
            marginRight: '10px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Test Session
        </button>
        
        <button 
          onClick={testCommissionDetails}
          disabled={loading}
          style={{ 
            padding: '10px 20px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Test Commission Details
        </button>
      </div>
      
      {loading && <p>Loading...</p>}
      
      {result && (
        <div style={{ 
          backgroundColor: '#f8f9fa', 
          padding: '15px', 
          borderRadius: '5px',
          border: '1px solid #dee2e6',
          whiteSpace: 'pre-wrap',
          overflow: 'auto',
          maxHeight: '500px'
        }}>
          {result}
        </div>
      )}
    </div>
  );
}
