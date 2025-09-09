import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const DEPARTMENTS = [
  'Computer Engineering',
  'Information Technology',
  'Civil Engineering',
  'Mechanical Engineering',
  'Electrical Engineering'
]

const YEARS = [1, 2, 3, 4]

const GRADES = ['N/A', 'A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F']

export default function AddStudent({ onStudentAdded, onCancel }) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    enrollmentNo: '',
    rollNo: '',
    department: user?.department || 'Computer Engineering',
    year: 1,
    attendance: 0,
    grade: 'N/A',
    remarks: '',
    progress: []
  })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Student name is required'
    }
    
    if (!formData.enrollmentNo.trim()) {
      newErrors.enrollmentNo = 'Enrollment number is required'
    }
    
    if (!formData.rollNo.trim()) {
      newErrors.rollNo = 'Roll number is required'
    }
    
    if (!formData.department) {
      newErrors.department = 'Department is required'
    }
    
    if (!formData.year) {
      newErrors.year = 'Year is required'
    }

    if (formData.attendance < 0 || formData.attendance > 100) {
      newErrors.attendance = 'Attendance must be between 0 and 100'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsLoading(true)
    
    try {
      const response = await fetch(`http://localhost:4000/api/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        onStudentAdded(data.student)
        setFormData({ 
          name: '', 
          enrollmentNo: '', 
          rollNo: '', 
          department: user?.department || 'Computer Engineering', 
          year: 1, 
          attendance: 0, 
          grade: 'N/A', 
          remarks: '', 
          progress: [] 
        })
        setErrors({})
      } else {
        setErrors({ general: data.message })
      }
    } catch (error) {
      setErrors({ general: 'Failed to add student. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content large-modal">
        <div className="modal-header">
          <h3>Add New Student</h3>
          <button onClick={onCancel} className="close-btn">&times;</button>
        </div>

        {errors.general && (
          <div className="error-message">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Student Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? 'error' : ''}
                placeholder="Enter student name"
                disabled={isLoading}
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="enrollmentNo">Enrollment No. *</label>
              <input
                type="text"
                id="enrollmentNo"
                name="enrollmentNo"
                value={formData.enrollmentNo}
                onChange={handleChange}
                className={errors.enrollmentNo ? 'error' : ''}
                placeholder="Enter enrollment number"
                disabled={isLoading}
              />
              {errors.enrollmentNo && <span className="error-text">{errors.enrollmentNo}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="rollNo">Roll No. *</label>
              <input
                type="text"
                id="rollNo"
                name="rollNo"
                value={formData.rollNo}
                onChange={handleChange}
                className={errors.rollNo ? 'error' : ''}
                placeholder="Enter roll number"
                disabled={isLoading}
              />
              {errors.rollNo && <span className="error-text">{errors.rollNo}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="department">Department *</label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={errors.department ? 'error' : ''}
                disabled={isLoading || user?.role === 'teacher'}
              >
                {DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              {errors.department && <span className="error-text">{errors.department}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="year">Year *</label>
              <select
                id="year"
                name="year"
                value={formData.year}
                onChange={handleChange}
                className={errors.year ? 'error' : ''}
                disabled={isLoading}
              >
                {YEARS.map(year => (
                  <option key={year} value={year}>
                    {year === 1 ? '1st Year' : year === 2 ? '2nd Year' : year === 3 ? '3rd Year' : '4th Year'}
                  </option>
                ))}
              </select>
              {errors.year && <span className="error-text">{errors.year}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="attendance">Attendance (%)</label>
              <input
                type="number"
                id="attendance"
                name="attendance"
                min="0"
                max="100"
                value={formData.attendance}
                onChange={handleChange}
                className={errors.attendance ? 'error' : ''}
                placeholder="0-100"
                disabled={isLoading}
              />
              {errors.attendance && <span className="error-text">{errors.attendance}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="grade">Grade</label>
              <select
                id="grade"
                name="grade"
                value={formData.grade}
                onChange={handleChange}
                disabled={isLoading}
              >
                {GRADES.map(grade => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="remarks">Remarks</label>
              <input
                type="text"
                id="remarks"
                name="remarks"
                value={formData.remarks}
                onChange={handleChange}
                placeholder="Enter remarks (optional)"
                disabled={isLoading}
                maxLength="500"
              />
            </div>
          </div>

          <div className="modal-actions">
            <button 
              type="button" 
              onClick={onCancel}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Adding...' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
