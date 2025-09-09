import mongoose from 'mongoose'
import Student from '../src/models/Student.js'
import User from '../src/models/User.js'
import dotenv from 'dotenv'

dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/'

const departments = [
  'Computer Engineering',
  'Information Technology',
  'Civil Engineering',
  'Mechanical Engineering',
  'Electrical Engineering'
]

const years = [1, 2, 3, 4]

const subjects = ['Maths', 'Physics', 'Programming', 'Mechanics', 'Electronics']

const grades = ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F']

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB')

    // Clear existing data
    await Student.deleteMany({})
    await User.deleteMany({})
    console.log('Cleared existing data')

    // Create users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
        department: 'Computer Engineering'
      },
      {
        name: 'John Smith',
        email: 'john.smith@example.com',
        password: 'teacher123',
        role: 'teacher',
        department: 'Computer Engineering'
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah.johnson@example.com',
        password: 'teacher123',
        role: 'teacher',
        department: 'Information Technology'
      },
      {
        name: 'Mike Davis',
        email: 'mike.davis@example.com',
        password: 'teacher123',
        role: 'teacher',
        department: 'Civil Engineering'
      },
      {
        name: 'Student User',
        email: 'student@example.com',
        password: 'student123',
        role: 'student',
        department: 'Computer Engineering'
      }
    ])
    console.log('Created users')

    // Create students with new fields
    const students = []
    
    departments.forEach((dept, deptIndex) => {
      years.forEach((year, yearIndex) => {
        const studentCount = Math.floor(Math.random() * 8) + 5 // 5-12 students per year
        
        for (let i = 1; i <= studentCount; i++) {
          const enrollmentNo = `${deptIndex + 1}${year}${String(i).padStart(3, '0')}`
          const rollNo = `${year}${String(i).padStart(2, '0')}`
          const attendance = Math.floor(Math.random() * 40) + 60 // 60-100%
          const grade = grades[Math.floor(Math.random() * grades.length)]
          const remarks = Math.random() > 0.7 ? 'Good performance' : ''
          
          // Generate random progress for subjects
          const progress = subjects.map(subject => ({
            subject,
            score: Math.floor(Math.random() * 40) + 60 // 60-100%
          }))

          students.push({
            name: `Student ${i} - ${dept} Year ${year}`,
            enrollmentNo,
            rollNo,
            department: dept,
            year,
            attendance,
            grade,
            remarks,
            progress
          })
        }
      })
    })

    await Student.create(students)
    console.log(`Created ${students.length} students`)

    console.log('Database seeded successfully!')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  }
}

seedDatabase()


