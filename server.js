const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/gradesio'
    );
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('connection error:', error.message);
    process.exit(1); // stop app if DB fails
  }
};

connectDB();

// Schemas
const sectionSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now }
});

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
  enrolledSubjects: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

const gradeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: String, required: true },
  quizzes: [{ score: Number, maxScore: Number, name: String }],
  assignments: [{ score: Number, maxScore: Number, name: String }],
  exams: [{ score: Number, maxScore: Number, name: String }],
  finalGrade: { type: Number, default: 0 }
});

// Models
const Section = mongoose.model('Section', sectionSchema);
const Student = mongoose.model('Student', studentSchema);
const Grade = mongoose.model('Grade', gradeSchema);

// Section Routes
app.get('/api/sections', async (req, res) => {
  try {
    const sections = await Section.find().sort({ createdAt: -1 });
    res.json(sections);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/sections', async (req, res) => {
  try {
    const section = new Section(req.body);
    await section.save();
    res.json(section);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/sections/:id', async (req, res) => {
  try {
    const section = await Section.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(section);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/sections/:id', async (req, res) => {
  try {
    await Section.findByIdAndDelete(req.params.id);
    await Student.deleteMany({ sectionId: req.params.id });
    res.json({ message: 'Section deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Student Routes
app.get('/api/students/section/:sectionId', async (req, res) => {
  try {
    const students = await Student.find({ sectionId: req.params.sectionId });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    await Grade.deleteMany({ studentId: req.params.id });
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Grade Routes
app.get('/api/grades/student/:studentId', async (req, res) => {
  try {
    const grades = await Grade.findOne({ studentId: req.params.studentId });
    res.json(grades || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/grades', async (req, res) => {
  try {
    let grade = await Grade.findOne({
      studentId: req.body.studentId,
      subject: req.body.subject
    });

    if (grade) {
      grade = await Grade.findByIdAndUpdate(grade._id, req.body, { new: true });
    } else {
      grade = new Grade(req.body);
      await grade.save();
    }

    res.json(grade);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});