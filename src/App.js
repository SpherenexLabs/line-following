import React, { useState, useEffect } from 'react';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB9ererNsNonAzH0zQo_GS79XPOyCoMxr4",
  authDomain: "waterdtection.firebaseapp.com",
  databaseURL: "https://waterdtection-default-rtdb.firebaseio.com",
  projectId: "waterdtection",
  storageBucket: "waterdtection.firebasestorage.app",
  messagingSenderId: "690886375729",
  appId: "1:690886375729:web:172c3a47dda6585e4e1810",
  measurementId: "G-TXF33Y6XY0"
};

// Initialize Firebase (simplified for this example)
// In a real app, you'd use Firebase SDK
const updateFirebase = async (path, value) => {
  try {
    const response = await fetch(`${firebaseConfig.databaseURL}/${path}.json`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(value)
    });
    return response.ok;
  } catch (error) {
    console.error('Error updating Firebase:', error);
    return false;
  }
};

const fetchFirebaseData = async (path) => {
  try {
    const response = await fetch(`${firebaseConfig.databaseURL}/${path}.json`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching Firebase data:', error);
    return null;
  }
};

export default function Dashboard() {
  const [currentMode, setCurrentMode] = useState('M');
  const [currentDirection, setCurrentDirection] = useState('S');
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Connected');

  // Load initial data from Firebase
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    const data = await fetchFirebaseData('Line_Following');
    if (data) {
      setCurrentMode(data.Mode || 'M');
      setCurrentDirection(data.Direction || 'S');
    }
  };

  const updateMode = async (mode) => {
    setIsLoading(true);
    const success = await updateFirebase('Line_Following/Mode', mode);
    if (success) {
      setCurrentMode(mode);
      // Reset to stop when changing modes
      if (mode !== 'M') {
        await updateFirebase('Line_Following/Direction', 'S');
        setCurrentDirection('S');
      }
      setConnectionStatus('Updated');
      setTimeout(() => setConnectionStatus('Connected'), 1500);
    } else {
      setConnectionStatus('Error');
      setTimeout(() => setConnectionStatus('Connected'), 3000);
    }
    setIsLoading(false);
  };

  const updateDirection = async (direction) => {
    setIsLoading(true);
    const success = await updateFirebase('Line_Following/Direction', direction);
    if (success) {
      setCurrentDirection(direction);
      setConnectionStatus('Updated');
      setTimeout(() => setConnectionStatus('Connected'), 1500);
    } else {
      setConnectionStatus('Error');
      setTimeout(() => setConnectionStatus('Connected'), 3000);
    }
    setIsLoading(false);
  };

  const getModeLabel = (mode) => {
    switch(mode) {
      case 'A': return 'Automatic';
      case 'L': return 'Line Following';
      case 'M': return 'Manual';
      default: return 'Unknown';
    }
  };

  const getDirectionLabel = (direction) => {
    switch(direction) {
      case 'F': return 'Front';
      case 'B': return 'Back';
      case 'L': return 'Left';
      case 'R': return 'Right';
      case 'S': return 'Stop';
      default: return 'Unknown';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🤖 Line Following Dashboard</h1>
        <div style={{
          ...styles.status,
          backgroundColor: connectionStatus === 'Connected' ? '#4CAF50' : 
                          connectionStatus === 'Updated' ? '#2196F3' : '#f44336'
        }}>
          {connectionStatus}
        </div>
      </div>

      <div style={styles.dashboard}>
        {/* Current Status */}
        <div style={styles.statusPanel}>
          <h2 style={styles.sectionTitle}>Current Status</h2>
          <div style={styles.statusGrid}>
            <div style={styles.statusItem}>
              <span style={styles.statusLabel}>Mode:</span>
              <span style={styles.statusValue}>{getModeLabel(currentMode)}</span>
            </div>
            <div style={styles.statusItem}>
              <span style={styles.statusLabel}>Direction:</span>
              <span style={styles.statusValue}>{getDirectionLabel(currentDirection)}</span>
            </div>
          </div>
        </div>

        {/* Mode Selection */}
        <div style={styles.controlPanel}>
          <h2 style={styles.sectionTitle}>Mode Selection</h2>
          <div style={styles.buttonGrid}>
            <button 
              style={{
                ...styles.modeButton,
                ...styles.automaticButton,
                ...(currentMode === 'A' ? styles.activeButton : {})
              }}
              onClick={() => updateMode('A')}
              disabled={isLoading}
            >
              🔄 Automatic
            </button>
            <button 
              style={{
                ...styles.modeButton,
                ...styles.lineFollowingButton,
                ...(currentMode === 'L' ? styles.activeButton : {})
              }}
              onClick={() => updateMode('L')}
              disabled={isLoading}
            >
              📏 Line Following
            </button>
            <button 
              style={{
                ...styles.modeButton,
                ...styles.manualButton,
                ...(currentMode === 'M' ? styles.activeButton : {})
              }}
              onClick={() => updateMode('M')}
              disabled={isLoading}
            >
              🎮 Manual
            </button>
          </div>
        </div>

        {/* Direction Controls - Only show in Manual mode */}
        {currentMode === 'M' && (
          <div style={styles.controlPanel}>
            <h2 style={styles.sectionTitle}>Direction Controls</h2>
            <div style={styles.directionGrid}>
              {/* Front */}
              <div style={styles.directionRow}>
                <button 
                  style={{
                    ...styles.directionButton,
                    ...(currentDirection === 'F' ? styles.activeDirectionButton : {})
                  }}
                  onClick={() => updateDirection('F')}
                  disabled={isLoading}
                >
                  ⬆️ Front
                </button>
              </div>
              
              {/* Left, Stop, Right */}
              <div style={styles.directionRow}>
                <button 
                  style={{
                    ...styles.directionButton,
                    ...(currentDirection === 'L' ? styles.activeDirectionButton : {})
                  }}
                  onClick={() => updateDirection('L')}
                  disabled={isLoading}
                >
                  ⬅️ Left
                </button>
                <button 
                  style={{
                    ...styles.directionButton,
                    ...styles.stopButton,
                    ...(currentDirection === 'S' ? styles.activeStopButton : {})
                  }}
                  onClick={() => updateDirection('S')}
                  disabled={isLoading}
                >
                  🛑 Stop
                </button>
                <button 
                  style={{
                    ...styles.directionButton,
                    ...(currentDirection === 'R' ? styles.activeDirectionButton : {})
                  }}
                  onClick={() => updateDirection('R')}
                  disabled={isLoading}
                >
                  ➡️ Right
                </button>
              </div>
              
              {/* Back */}
              <div style={styles.directionRow}>
                <button 
                  style={{
                    ...styles.directionButton,
                    ...(currentDirection === 'B' ? styles.activeDirectionButton : {})
                  }}
                  onClick={() => updateDirection('B')}
                  disabled={isLoading}
                >
                  ⬇️ Back
                </button>
              </div>
            </div>
          </div>
        )}

        {isLoading && (
          <div style={styles.loadingOverlay}>
            <div style={styles.spinner}></div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    padding: '20px',
  },
  
  header: {
    textAlign: 'center',
    marginBottom: '30px',
    position: 'relative',
  },
  
  title: {
    fontSize: '2.5rem',
    color: 'white',
    margin: '0 0 20px 0',
    textShadow: '0 2px 4px rgba(0,0,0,0.3)',
  },
  
  status: {
    display: 'inline-block',
    padding: '8px 16px',
    borderRadius: '20px',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '0.9rem',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  
  dashboard: {
    maxWidth: '800px',
    margin: '0 auto',
    position: 'relative',
  },
  
  statusPanel: {
    background: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '15px',
    padding: '25px',
    marginBottom: '25px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
    backdropFilter: 'blur(10px)',
  },
  
  controlPanel: {
    background: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '15px',
    padding: '25px',
    marginBottom: '25px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
    backdropFilter: 'blur(10px)',
  },
  
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#333',
    marginBottom: '20px',
    borderBottom: '2px solid #667eea',
    paddingBottom: '10px',
  },
  
  statusGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  
  statusItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '15px',
    background: 'linear-gradient(45deg, #f0f2f5, #e1e8ed)',
    borderRadius: '10px',
  },
  
  statusLabel: {
    fontSize: '0.9rem',
    color: '#666',
    marginBottom: '5px',
  },
  
  statusValue: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: '#333',
  },
  
  buttonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
  },
  
  modeButton: {
    padding: '15px 20px',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    border: '2px solid transparent',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    color: 'white',
    outline: 'none',
  },
  
  automaticButton: {
    background: 'linear-gradient(45deg, #FF6B6B, #FF8E53)',
  },
  
  lineFollowingButton: {
    background: 'linear-gradient(45deg, #4ECDC4, #44A08D)',
  },
  
  manualButton: {
    background: 'linear-gradient(45deg, #667eea, #764ba2)',
  },
  
  activeButton: {
    transform: 'scale(1.05)',
    boxShadow: '0 5px 20px rgba(0, 0, 0, 0.3)',
    border: '2px solid #fff',
  },
  
  directionGrid: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
  },
  
  directionRow: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
  },
  
  directionButton: {
    padding: '12px 20px',
    fontSize: '1rem',
    fontWeight: 'bold',
    background: 'linear-gradient(45deg, #74b9ff, #0984e3)',
    color: 'white',
    border: '2px solid transparent',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minWidth: '100px',
    outline: 'none',
  },
  
  stopButton: {
    background: 'linear-gradient(45deg, #fd79a8, #e84393)',
  },
  
  activeDirectionButton: {
    transform: 'scale(1.1)',
    boxShadow: '0 4px 15px rgba(116, 185, 255, 0.4)',
    border: '2px solid #fff',
  },
  
  activeStopButton: {
    transform: 'scale(1.1)',
    boxShadow: '0 4px 15px rgba(253, 121, 168, 0.4)',
    border: '2px solid #fff',
  },
  
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(255, 255, 255, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '15px',
  },
  
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};

// Add keyframes for spinner animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  button:hover:not(:disabled) {
    transform: translateY(-2px);
  }
  
  button:active:not(:disabled) {
    transform: translateY(0);
  }
  
  button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;
document.head.appendChild(styleSheet);