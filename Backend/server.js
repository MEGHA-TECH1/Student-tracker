import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'

import studentsRouter from './src/routes/students.js'
import authRouter from './src/routes/auth.js'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_tracker'
const PORT = process.env.PORT || 4000

// Root health check
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Student Tracker Backend is running',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/api/health',
      test: '/api/test',
      auth: '/api/auth',
      students: '/api/students'
    }
  })
})

// Test routes for debugging
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' })
})

app.get('/api/test', (req, res) => {
  res.json({ message: 'Test route working', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRouter)
app.use('/api/students', studentsRouter)

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(PORT, () => console.log(`Backend listening on port ${PORT}`))
  })
  .catch((err) => {
    console.error('MongoDB connection error', err)
    process.exit(1)
  })


