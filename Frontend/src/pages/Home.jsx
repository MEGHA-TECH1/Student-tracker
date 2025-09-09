import { Link } from 'react-router-dom'

const DEPARTMENTS = [
  { key: 'Computer Engineering', code: 'computer-engineering', totalYears: 4, icon: '💻' },
  { key: 'Information Technology', code: 'information-technology', totalYears: 4, icon: '🌐' },
  { key: 'Civil Engineering', code: 'civil-engineering', totalYears: 4, icon: '🏗️' },
  { key: 'Mechanical Engineering', code: 'mechanical-engineering', totalYears: 4, icon: '⚙️' },
  { key: 'Electrical Engineering', code: 'electrical-engineering', totalYears: 4, icon: '⚡' }
]

export default function Home() {
  return (
    <div className="fade-in">
      <h2 className="section-title">Choose Your Department</h2>
      <p className="text-center mb-5" style={{ color: '#6b7280', fontSize: '18px' }}>
        Select a department to view available years and student information
      </p>
      <div className="grid">
        {DEPARTMENTS.map((d) => (
          <Link key={d.code} to={`/department/${d.code}`} className="card">
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>{d.icon}</div>
            <h3 className="card-title">{d.key}</h3>
            <p className="card-subtitle">{d.totalYears} years program</p>
          </Link>
        ))}
      </div>
    </div>
  )
}


