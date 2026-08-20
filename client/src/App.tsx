import { useState, useEffect } from 'react'
import type { ApplicationProps } from './types'

function App() {
  const [applications, setApplications] = useState<ApplicationProps[]>([])

  useEffect(() => {
    async function fetchApplications() {
      const response = await fetch('http://localhost:3000/applications')
      const data = await response.json()
      setApplications(data)
    }
    fetchApplications()
  }, [])

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>Job Applications</h2>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '2px solid #333', backgroundColor: '#f4f4f4' }}>
            <th style={{ padding: '8px' }}>Company</th>
            <th style={{ padding: '8px' }}>Role</th>
            <th style={{ padding: '8px' }}>Location</th>
            <th style={{ padding: '8px' }}>Applied Date</th>
            <th style={{ padding: '8px' }}>Difficulty</th>
            <th style={{ padding: '8px' }}>Type</th>
            <th style={{ padding: '8px' }}>Source</th>
              <th style={{ padding: '8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app, index) => (
              // Using a fallback key combination since company or role alone might repeat
              <tr key={`${app.company}-${app.role}-${index}`} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '8px', fontWeight: 'bold' }}>{app.company}</td>
                <td style={{ padding: '8px' }}>{app.role}</td>
                <td style={{ padding: '8px' }}>{app.location}</td>
                <td style={{ padding: '8px' }}>{app.applied_date}</td>
                <td style={{ padding: '8px' }}>{app.difficulty}</td>
                <td style={{ padding: '8px' }}>{app.application_type}</td>
                <td style={{ padding: '8px' }}>{app.source}</td>
                <td style={{ padding: '8px' }}>{app.status || 'applied'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
  )
}

export default App
