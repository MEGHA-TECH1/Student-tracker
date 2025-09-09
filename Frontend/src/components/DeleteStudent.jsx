import { useState } from 'react'

export default function DeleteStudent({ student, onStudentDeleted, onCancel }) {
  const [isLoading, setIsLoading] = useState(false)

  const handleDelete = async () => {
    setIsLoading(true)
    
    try {
      const response = await fetch(`http://localhost:4000/api/students/${student._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      if (response.ok) {
        onStudentDeleted(student._id)
      } else {
        const data = await response.json()
        alert(`Failed to delete student: ${data.message}`)
      }
    } catch (error) {
      alert('Failed to delete student. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3>Delete Student</h3>
          <button onClick={onCancel} className="close-btn">&times;</button>
        </div>

        <div className="delete-warning">
          <div className="warning-icon">⚠️</div>
          <h4>Are you sure you want to delete this student?</h4>
          <p>
            <strong>{student?.name}</strong> from {student?.department} - Year {student?.year}
          </p>
          <p className="warning-text">
            This action cannot be undone. All student data and progress records will be permanently deleted.
          </p>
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
            type="button" 
            onClick={handleDelete}
            className="btn btn-danger"
            disabled={isLoading}
          >
            {isLoading ? 'Deleting...' : 'Delete Student'}
          </button>
        </div>
      </div>
    </div>
  )
}
