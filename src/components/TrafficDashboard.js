import React, { useState, useEffect } from 'react';

const TrafficDashboard = () => {

  const [stats, setStats] = useState({
    car: 0,
    bus: 0,
    truck: 0,
    motorcycle: 0,
    total: 0,
    light_status: 'RED',
    timer: 0
  });

  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      fetch('http://127.0.0.1:5000/stats')
        .then(res => res.json())
        .then(data => setStats(data))
        .catch(err => console.error(err));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // 🔥 Upload
  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const uploadVideo = () => {
    if (!selectedFile) return alert("Select video");

    const formData = new FormData();
    formData.append("video", selectedFile);

    fetch("http://127.0.0.1:5000/upload", {
      method: "POST",
      body: formData
    }).then(() => alert("Uploaded!"));
  };

  const activeRed = '#ef4444';
  const activeGreen = '#22c55e';

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', color: '#fff', padding: '2rem' }}>

      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ color: '#38bdf8' }}>Smart Traffic AI</h1>
          <p style={{ color: '#94a3b8' }}>Real-time YOLOv8 Vehicle Detection</p>

          {/* Upload */}
          <div style={{ marginTop: '10px' }}>
            <input type="file" onChange={handleFileChange}/>
            <button onClick={uploadVideo} style={{ marginLeft: '10px' }}>
              Upload
            </button>
          </div>
        </div>

        <div style={{ color: '#22c55e' }}>● SYSTEM LIVE</div>
      </div>

      <hr style={{ borderColor: '#1e293b' }}/>

      {/* MAIN */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>

        {/* VIDEO */}
        <div style={{ background: '#1e293b', padding: '15px', borderRadius: '15px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Camera 01: Main Intersection</span>
            <span>{stats.total} Objects Detected</span>
          </div>

          <img src="http://127.0.0.1:5000/video" style={{ width: '100%', borderRadius: '10px' }} />
        </div>

        {/* RIGHT PANEL */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* 🚦 TRAFFIC LIGHT */}
          <div style={{ background: '#1e293b', padding: '20px', borderRadius: '15px', display: 'flex', justifyContent: 'space-between' }}>

            {/* Lights */}
            <div style={{ background: '#020617', padding: '10px', borderRadius: '30px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              
              {/* RED */}
              <div style={{
                width: '50px', height: '50px', borderRadius: '50%',
                background: stats.light_status === 'RED' ? activeRed : '#450a0a',
                boxShadow: stats.light_status === 'RED' ? `0 0 20px ${activeRed}` : 'none'
              }}/>

              {/* YELLOW */}
              <div style={{
                width: '50px', height: '50px', borderRadius: '50%',
                background: stats.light_status === 'YELLOW' ? '#facc15' : '#422006',
                boxShadow: stats.light_status === 'YELLOW' ? `0 0 20px #facc15` : 'none'
              }}/>

              {/* GREEN */}
              <div style={{
                width: '50px', height: '50px', borderRadius: '50%',
                background: stats.light_status === 'GREEN' ? activeGreen : '#052e16',
                boxShadow: stats.light_status === 'GREEN' ? `0 0 20px ${activeGreen}` : 'none'
              }}/>
            </div>

            {/* STATUS */}
            <div>
              <h3>Current Phase</h3>
              <h1 style={{ 
                fontSize: '36px',
                fontWeight: 'bold',
                margin: '0 0 10px 0',
                color:
                  stats.light_status === "GREEN"
                    ? activeGreen
                    : stats.light_status === "YELLOW"
                    ? "#facc15"
                    : activeRed
              }}>
                {stats.light_status}
              </h1>

              <div style={{ 
                  backgroundColor: '#0f172a',
                  padding: '15px',
                  borderRadius: '12px',
                  border: '1px solid #334155',
                  marginTop: '10px',
                  textAlign: 'center'
                }}>

                  <p style={{ 
                    margin: 0, 
                    color: '#64748b', 
                    fontSize: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}>
                    {stats.light_status === 'GREEN' ? 'CLEARING QUEUE IN' : 'WAITING FOR GREEN'}
                  </p>

                  <div style={{ 
                    fontSize: '48px',
                    fontWeight: 'bold',
                    fontFamily: 'monospace',
                    lineHeight: '1',
                    color:
                      stats.light_status === "GREEN"
                        ? activeGreen
                        : stats.light_status === "YELLOW"
                        ? "#facc15"
                        : "#cbd5e1"
                  }}>
                    {stats.timer > 0 ? `00:${stats.timer.toString().padStart(2, '0')}` : '--:--'}
                  </div>

                </div>
            </div>
          </div>

          {/* VEHICLE CARDS */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <Card title="Cars" value={stats.car} icon="🚗" />
            <Card title="Motorcycles" value={stats.motorcycle} icon="🏍️" />
            <Card title="Buses" value={stats.bus} icon="🚌" />
            <Card title="Trucks" value={stats.truck} icon="🚛" />
          </div>

        </div>
      </div>
    </div>
  );
};

const Card = ({ title, value, icon }) => (
  <div style={{ background: '#1e293b', padding: '15px', borderRadius: '10px', display: 'flex', gap: '10px' }}>
    <div style={{ fontSize: '24px' }}>{icon}</div>
    <div>
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  </div>
);

export default TrafficDashboard;