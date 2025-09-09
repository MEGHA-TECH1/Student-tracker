import mongoose from 'mongoose'

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  enrollmentNo: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  rollNo: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    required: true,
    enum: ['Computer Engineering', 'Information Technology', 'Civil Engineering', 'Mechanical Engineering', 'Electrical Engineering']
  },
  year: {
    type: Number,
    required: true,
    min: 1,
    max: 4
  },
  attendance: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  grade: {
    type: String,
    default: 'N/A',
    enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F', 'N/A']
  },
  remarks: {
    type: String,
    default: '',
    trim: true,
    maxlength: 500
  },
  progress: [{
    subject: {
      type: String,
      required: true,
      trim: true
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    }
  }]
}, {
  timestamps: true
})

// Compound index for department and year for better query performance
studentSchema.index({ department: 1, year: 1 })

// Compound index for enrollment and roll number uniqueness within department
studentSchema.index({ department: 1, enrollmentNo: 1 }, { unique: true })
studentSchema.index({ department: 1, rollNo: 1 }, { unique: true })

export default mongoose.model('Student', studentSchema)


