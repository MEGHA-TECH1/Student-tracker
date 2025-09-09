import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import AddStudent from '../components/AddStudent.jsx'
import EditStudent from '../components/EditStudent.jsx'
import DeleteStudent from '../components/DeleteStudent.jsx'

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

function averageScore(progress) {
  if (!progress || progress.length === 0) return 0
  const sum = progress.reduce((acc, p) => acc + (p.score || 0), 0)
  return Math.round((sum / progress.length) * 10) / 10
}

function getProgressColor(score) {
  if (score >= 80) return '#10b981'
  if (score >= 60) return '#f59e0b'
  return '#ef4444'
}

function getGradeColor(grade) {
  switch (grade) {
    case 'A+': return '#10b981'
    case 'A': return '#059669'
    case 'B+': return '#10b981'
    case 'B': return '#f59e0b'
    case 'C+': return '#f59e0b'
    case 'C': return '#f97316'
    case 'D': return '#ef4444'
    case 'F': return '#dc2626'
    default: return '#6b7280'
  }
}

export default function Students() {
  const { dept, year } = useParams()
  const { user } = useAuth()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)
  const [deletingStudent, setDeletingStudent] = useState(null)

  const deptName = DEPT_NAME[dept] || 'Department'
  const deptIcon = DEPT_ICONS[dept] || '🎓'
  const canManageStudents = user?.role === 'admin' || (user?.role === 'teacher' && user?.department === deptName)

  useEffect(() => {
    setLoading(true)
    setError('')
    const controller = new AbortController()
    const params = new URLSearchParams({ department: deptName, year })
    fetch(`http://localhost:4000/api/students?${params.toString()}`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to fetch')
        return res.json()
      })
      .then((data) => setStudents(data))
      .catch((err) => {
        if (err.name !== 'AbortError') setError('Could not load students')
      })
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [deptName, year])

  const list = useMemo(() => students, [students])

  const handleStudentAdded = (newStudent) => {
    setStudents(prev => [...prev, newStudent])
    setShowAddModal(false)
  }

  const handleStudentUpdated = (updatedStudent) => {
    setStudents(prev => prev.map(s => s._id === updatedStudent._id ? updatedStudent : s))
    setEditingStudent(null)
  }

  const handleStudentDeleted = (studentId) => {
    setStudents(prev => prev.filter(s => s._id !== studentId))
    setDeletingStudent(null)
  }

  const refreshStudents = () => {
    setLoading(true)
    const params = new URLSearchParams({ department: deptName, year })
    fetch(`http://localhost:4000/api/students?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to fetch')
        return res.json()
      })
      .then((data) => setStudents(data))
      .catch((err) => setError('Could not load students'))
      .finally(() => setLoading(false))
  }

  return (
    <div className="fade-in">
      <div className="breadcrumbs">
        <Link to="/">Departments</Link> / <Link to={`/department/${dept}`}>{deptName}</Link> / Year {year}
      </div>
      
      <div className="text-center mb-5">
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>{deptIcon}</div>
        <h2 className="section-title">{deptName} - Year {year}</h2>
        <p style={{ color: '#6b7280', fontSize: '18px' }}>
          Student progress and performance overview
        </p>
      </div>

      {canManageStudents && (
        <div className="management-actions">
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
          >
            ➕ Add New Student
          </button>
          <button 
            onClick={refreshStudents}
            className="btn btn-secondary"
          >
            🔄 Refresh
          </button>
        </div>
      )}

      {loading && (
        <div className="loading">
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
          <p>Loading students...</p>
        </div>
      )}
      
      {error && (
        <div className="error">
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
          <p>{error}</p>
        </div>
      )}
      
      {!loading && !error && (
        <>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '24px',
            padding: '16px 20px',
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <span style={{ fontWeight: 600, color: '#374151' }}>Total Students: {list.length}</span>
            <span style={{ 
              padding: '8px 16px', 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: 600
            }}>
              {deptName}
            </span>
          </div>
          
          {list.length > 0 ? (
            <div className="students-table-container">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>Sr No.</th>
                    <th>Name</th>
                    <th>Enrollment No.</th>
                    <th>Roll No.</th>
                    <th>Attendance (%)</th>
                    <th>Grade</th>
                    <th>Average Score</th>
                    <th>Remarks</th>
                    {canManageStudents && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {list.map((student, index) => {
                    const avg = averageScore(student.progress)
                    const progressColor = getProgressColor(avg)
                    const gradeColor = getGradeColor(student.grade)
                    
                    return (
                      <tr key={student._id}>
                        <td className="sr-no">{index + 1}</td>
                        <td className="student-name">
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '16px' }}>{student.name}</div>
                            <div style={{ fontSize: 12, color: '#6b7280' }}>
                              {student.department} • Year {student.year}
                            </div>
                          </div>
                        </td>
                        <td className="enrollment-no">{student.enrollmentNo}</td>
                        <td className="roll-no">{student.rollNo}</td>
                        <td className="attendance">
                          <div className="attendance-bar">
                            <div 
                              className="attendance-fill"
                              style={{ 
                                width: `${student.attendance || 0}%`,
                                backgroundColor: student.attendance >= 75 ? '#10b981' : 
                                               student.attendance >= 60 ? '#f59e0b' : '#ef4444'
                              }}
                            />
                            <span className="attendance-text">{student.attendance || 0}%</span>
                          </div>
                        </td>
                        <td className="grade">
                          <span 
                            className="grade-badge"
                            style={{ 
                              backgroundColor: gradeColor,
                              color: 'white'
                            }}
                          >
                            {student.grade || 'N/A'}
                          </span>
                        </td>
                        <td className="average-score">
                          <div className="progress" aria-label={`Average progress ${avg}%`}>
                            <div style={{ 
                              width: `${avg}%`, 
                              background: `linear-gradient(90deg, ${progressColor}, ${progressColor}dd)` 
                            }} />
                          </div>
                          <span className="score-text">{avg}%</span>
                        </td>
                        <td className="remarks">
                          <span className="remarks-text" title={student.remarks || 'No remarks'}>
                            {student.remarks || '-'}
                          </span>
                        </td>
                        {canManageStudents && (
                          <td className="actions">
                            <div className="student-actions">
                              <button 
                                onClick={() => setEditingStudent(student)}
                                className="btn btn-secondary btn-sm"
                                title="Edit Student"
                              >
                                ✏️ Edit
                              </button>
                              <button 
                                onClick={() => setDeletingStudent(student)}
                                className="btn btn-danger btn-sm"
                                title="Delete Student"
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ 
              textAlign: 'center', 
              padding: '60px 20px',
              color: '#6b7280',
              fontSize: '18px'
            }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>📚</div>
              <p>No students found for this department and year.</p>
              {canManageStudents && (
                <button 
                  onClick={() => setShowAddModal(true)}
                  className="btn btn-primary mt-3"
                >
                  Add Your First Student
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {showAddModal && (
        <AddStudent 
          onStudentAdded={handleStudentAdded}
          onCancel={() => setShowAddModal(false)}
        />
      )}

      {editingStudent && (
        <EditStudent 
          student={editingStudent}
          onStudentUpdated={handleStudentUpdated}
          onCancel={() => setEditingStudent(null)}
        />
      )}

      {deletingStudent && (
        <DeleteStudent 
          student={deletingStudent}
          onStudentDeleted={handleStudentDeleted}
          onCancel={() => setDeletingStudent(null)}
        />
      )}
    </div>
  )
}


