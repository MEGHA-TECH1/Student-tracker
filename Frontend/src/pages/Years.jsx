import { Link, useParams } from 'react-router-dom'

const DEPT_NAME = {
  'computer-engineering': 'Computer Engineering',
  'information-technology': 'Information Technology',
  'civil-engineering': 'Civil Engineering',
  'mechanical-engineering': 'Mechanical Engineering',
  'electrical-engineering': 'Electrical Engineering'
}

const DEPT_ICONS = {
  'computer-engineering': '💻',
  'information-technology': '🌐',
  'civil-engineering': '🏗️',
  'mechanical-engineering': '⚙️',
  'electrical-engineering': '⚡'
}

export default function Years() {
  const { dept } = useParams()
  const deptName = DEPT_NAME[dept] || 'Department'
  const deptIcon = DEPT_ICONS[dept] || '🎓'
  const years = [1, 2, 3, 4]

  return (
    <div className="fade-in">
      <div className="breadcrumbs">
        <Link to="/">Departments</Link> / {deptName}
      </div>
      <div className="text-center mb-5">
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>{deptIcon}</div>
        <h2 className="section-title">{deptName}</h2>
        <p style={{ color: '#6b7280', fontSize: '18px' }}>
          Select a year to view student information and progress
        </p>
      </div>
      <div className="grid">
        {years.map((y) => (
          <Link key={y} to={`/department/${dept}/year/${y}`} className="card">
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>
              {y === 1 ? '1️⃣' : y === 2 ? '2️⃣' : y === 3 ? '3️⃣' : '4️⃣'}
            </div>
            <h3 className="card-title">
              {y === 1 ? '1st Year' : y === 2 ? '2nd Year' : y === 3 ? '3rd Year' : '4th Year'}
            </h3>
            <p className="card-subtitle">{deptName}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}


