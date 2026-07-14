const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB (Free Open Source Database)
// mongoose.connect('mongodb://localhost:27017/examDB')
//   .then(() => console.log("Database connected successfully"))
//   .catch(err => console.log(err));

// Connect to MongoDB (Free Open Source Database)
mongoose.connect('mongodb://adminuser:MySecurePassword123@ac-uk9whke-shard-00-00.eoihqkr.mongodb.net:27017,ac-uk9whke-shard-00-01.eoihqkr.mongodb.net:27017,ac-uk9whke-shard-00-02.eoihqkr.mongodb.net:27017/?ssl=true&replicaSet=atlas-1yryhq-shard-0&authSource=admin&appName=Cluster0')
  .then(async () => {
    console.log(" cloud Database connected successfully");
    
   // AUTOMATIC QUESTION INSERTER FOR TESTING
    const count = await Question.countDocuments();
    if (count === 0) {
        console.log("Database is empty! Inserting sample questions...");
        await Question.insertMany([
            {
                questionText: "What does HTML stand for?",
                options: ["Hyper Text Markup Language", "High Text Machine Language", "Hyperlink and Text Management Language", "Home Tool Markup Language"],
                correctAnswer: 0
            },
            {
                questionText: "Which programming language is known as the language of the web?",
                options: ["Python", "C++", "JavaScript", "Java"],
                correctAnswer: 2
            },
            {
                questionText: "Which open-source framework are we using to build our desktop app wrapper?",
                options: ["Angular", "Electron.js", "Django", "Laravel"],
                correctAnswer: 1
            }
        ]);
        console.log("Sample questions inserted!");
    }
  })
  .catch(err => console.log(err));


// Create a Structure for Exam Questions
const QuestionSchema = new mongoose.Schema({
    questionText: String,
    options: [String],
    correctAnswer: Number // Index of the correct option (0, 1, 2, or 3)
});
const Question = mongoose.model('Question', QuestionSchema);

// API Route 1: Get all questions for the student
app.get('/api/questions', async (req, res) => {
    try {
        const questions = await Question.find();
        res.json(questions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ADDED NEW API ROUTE: Post/Add new questions to the database
app.post('/api/questions', async (req, res) => {
    try {
        // This accepts either a single question object or an array of multiple questions
        const savedQuestions = await Question.insertMany(req.body);
        res.json({ message: "Questions added successfully!", data: savedQuestions });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// API Route 2: Submit answers and calculate score
app.post('/api/submit', async (req, res) => {
    try {
        const { studentName, studentAnswers } = req.body;
        const actualQuestions = await Question.find();
        let score = 0;

        actualQuestions.forEach((q, index) => {
            // Checks if the student's answer matches the database answer
            if (studentAnswers[index] === q.correctAnswer) {
                score++;
            }
        });

        res.json({ message: "Exam Submitted!", score: `${score}/${actualQuestions.length}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(5000, () => console.log("Exam Server running on port 5000"));