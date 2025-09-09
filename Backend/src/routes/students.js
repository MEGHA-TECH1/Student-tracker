import { Router } from 'express'
import Student from '../models/Student.js'
import { auth, requireRole } from '../middleware/auth.js'

const router = Router()

// GET /api/students?department=...&year=... (Public - but can be restricted)
router.get('/', async (req, res) => {
  try {
    const { department, year } = req.query
    const query = {}
    if (department) query.department = department
    if (year) query.year = Number(year)
    
    console.log('Fetching students with query:', query)
    const students = await Student.find(query).sort({ rollNo: 1 })
    console.log(`Found ${students.length} students`)
    
    res.json(students)
  } catch (err) {
    console.error('Error fetching students:', err)
    res.status(500).json({ message: 'Failed to fetch students', error: err.message })
  }
})

// GET /api/students/:id - Get single student
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
    if (!student) {
      return res.status(404).json({ message: 'Student not found' })
    }
    res.json(student)
  } catch (err) {
    console.error('Error fetching student:', err)
    res.status(500).json({ message: 'Failed to fetch student', error: err.message })
  }
})

// POST /api/students - Create new student (Teachers and Admins only)
router.post('/', auth, requireRole(['admin', 'teacher']), async (req, res) => {
  try {
    console.log('Creating student with data:', req.body)
    console.log('User making request:', req.user)
    
    const { 
      name, 
      enrollmentNo, 
      rollNo, 
      department, 
      year, 
      attendance, 
      grade, 
      remarks, 
      progress 
    } = req.body
    
    // Validate required fields
    if (!name || !enrollmentNo || !rollNo || !department || !year) {
      console.log('Validation failed - missing required fields')
      return res.status(400).json({ 
        message: 'Name, Enrollment No., Roll No., department, and year are required' 
      })
    }

    // Teachers can only add students to their own department
    if (req.user.role === 'teacher' && req.user.department !== department) {
      console.log('Teacher trying to add student to different department')
      return res.status(403).json({ 
        message: 'You can only add students to your own department' 
      })
    }

    // Check if enrollment number already exists in the department
    const existingEnrollment = await Student.findOne({ 
      department, 
      enrollmentNo 
    })
    if (existingEnrollment) {
      console.log('Enrollment number already exists')
      return res.status(400).json({ 
        message: 'Enrollment number already exists in this department' 
      })
    }

    // Check if roll number already exists in the department
    const existingRollNo = await Student.findOne({ 
      department, 
      rollNo 
    })
    if (existingRollNo) {
      console.log('Roll number already exists')
      return res.status(400).json({ 
        message: 'Roll number already exists in this department' 
      })
    }

    const studentData = {
      name,
      enrollmentNo,
      rollNo,
      department,
      year: Number(year),
      attendance: attendance || 0,
      grade: grade || 'N/A',
      remarks: remarks || '',
      progress: progress || []
    }
    
    console.log('Creating student with validated data:', studentData)
    
    const student = await Student.create(studentData)
    console.log('Student created successfully:', student._id)

    res.status(201).json({
      message: 'Student created successfully',
      student
    })
  } catch (err) {
    console.error('Error creating student:', err)
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: 'Student with this enrollment number or roll number already exists' 
      })
    }
    res.status(400).json({ 
      message: 'Failed to create student', 
      error: err.message,
      details: err.toString()
    })
  }
})

// PUT /api/students/:id - Update student (Teachers and Admins only)
router.put('/:id', auth, requireRole(['admin', 'teacher']), async (req, res) => {
  try {
    console.log('Updating student:', req.params.id, 'with data:', req.body)
    
    const { 
      name, 
      enrollmentNo, 
      rollNo, 
      department, 
      year, 
      attendance, 
      grade, 
      remarks, 
      progress 
    } = req.body
    const studentId = req.params.id

    // Find the student first
    const existingStudent = await Student.findById(studentId)
    if (!existingStudent) {
      console.log('Student not found for update')
      return res.status(404).json({ message: 'Student not found' })
    }

    // Teachers can only update students in their own department
    if (req.user.role === 'teacher') {
      if (req.user.department !== existingStudent.department) {
        console.log('Teacher trying to update student from different department')
        return res.status(403).json({ 
          message: 'You can only update students in your own department' 
        })
      }
      if (department && req.user.department !== department) {
        console.log('Teacher trying to move student to different department')
        return res.status(403).json({ 
          message: 'You cannot move students to other departments' 
        })
      }
    }

    // Check for duplicate enrollment/roll numbers if they're being changed
    if (enrollmentNo && enrollmentNo !== existingStudent.enrollmentNo) {
      const existingEnrollment = await Student.findOne({ 
        department: department || existingStudent.department, 
        enrollmentNo 
      })
      if (existingEnrollment) {
        console.log('Enrollment number conflict during update')
        return res.status(400).json({ 
          message: 'Enrollment number already exists in this department' 
        })
      }
    }

    if (rollNo && rollNo !== existingStudent.rollNo) {
      const existingRollNo = await Student.findOne({ 
        department: department || existingStudent.department, 
        rollNo 
      })
      if (existingRollNo) {
        console.log('Roll number conflict during update')
        return res.status(400).json({ 
          message: 'Roll number already exists in this department' 
        })
      }
    }

    const updates = {}
    if (name) updates.name = name
    if (enrollmentNo) updates.enrollmentNo = enrollmentNo
    if (rollNo) updates.rollNo = rollNo
    if (department) updates.department = department
    if (year) updates.year = Number(year)
    if (attendance !== undefined) updates.attendance = Number(attendance)
    if (grade) updates.grade = grade
    if (remarks !== undefined) updates.remarks = remarks
    if (progress) updates.progress = progress

    console.log('Applying updates:', updates)

    const updatedStudent = await Student.findByIdAndUpdate(
      studentId,
      updates,
      { new: true, runValidators: true }
    )

    console.log('Student updated successfully')

    res.json({
      message: 'Student updated successfully',
      student: updatedStudent
    })
  } catch (err) {
    console.error('Error updating student:', err)
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: 'Student with this enrollment number or roll number already exists' 
      })
    }
    res.status(400).json({ 
      message: 'Failed to update student', 
      error: err.message,
      details: err.toString()
    })
  }
})

// DELETE /api/students/:id - Delete student (Teachers and Admins only)
router.delete('/:id', auth, requireRole(['admin', 'teacher']), async (req, res) => {
  try {
    console.log('Deleting student:', req.params.id)
    
    const studentId = req.params.id

    // Find the student first
    const existingStudent = await Student.findById(studentId)
    if (!existingStudent) {
      console.log('Student not found for deletion')
      return res.status(404).json({ message: 'Student not found' })
    }

    // Teachers can only delete students in their own department
    if (req.user.role === 'teacher' && req.user.department !== existingStudent.department) {
      console.log('Teacher trying to delete student from different department')
      return res.status(403).json({ 
        message: 'You can only delete students in your own department' 
      })
    }

    await Student.findByIdAndDelete(studentId)
    console.log('Student deleted successfully')

    res.json({
      message: 'Student deleted successfully'
    })
  } catch (err) {
    console.error('Error deleting student:', err)
    res.status(500).json({ 
      message: 'Failed to delete student', 
      error: err.message,
      details: err.toString()
    })
  }
})

// PUT /api/students/:id/progress - Update student progress (Teachers and Admins only)
router.put('/:id/progress', auth, requireRole(['admin', 'teacher']), async (req, res) => {
  try {
    const { progress } = req.body
    const studentId = req.params.id

    if (!progress || !Array.isArray(progress)) {
      return res.status(400).json({ 
        message: 'Progress must be an array' 
      })
    }

    // Find the student first
    const existingStudent = await Student.findById(studentId)
    if (!existingStudent) {
      return res.status(404).json({ message: 'Student not found' })
    }

    // Teachers can only update students in their own department
    if (req.user.role === 'teacher' && req.user.department !== existingStudent.department) {
      return res.status(403).json({ 
        message: 'You can only update students in your own department' 
      })
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      studentId,
      { progress },
      { new: true, runValidators: true }
    )

    res.json({
      message: 'Student progress updated successfully',
      student: updatedStudent
    })
  } catch (err) {
    console.error('Error updating student progress:', err)
    res.status(400).json({ 
      message: 'Failed to update student progress', 
      error: err.message 
    })
  }
})

export default router


