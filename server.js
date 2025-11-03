const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const PORT = 5000;

load_env = require('dotenv').config();
// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection string - REPLACE WITH YOUR CONNECTION STRING
const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = 'test';
const COLLECTION_NAME = 'admin_clues';

let db;
let collection;

// Connect to MongoDB
async function connectDB() {
  try {
    const client = await MongoClient.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');
    db = client.db(DB_NAME);
    collection = db.collection(COLLECTION_NAME);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

// Routes

// Get all quizzes
app.get('/api/quizzes', async (req, res) => {
  try {
    const quizzes = await collection.find({}).toArray();
    res.json(quizzes);
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({ message: 'Failed to fetch quizzes' });
  }
});

// Get a single quiz by ID
app.get('/api/quizzes/:id', async (req, res) => {
  try {
    const quiz = await collection.findOne({ _id: new ObjectId(req.params.id) });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.json(quiz);
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({ message: 'Failed to fetch quiz' });
  }
});

// Create a new quiz
app.post('/api/quizzes', async (req, res) => {
  try {
    const { username, clues, answer } = req.body;

    // Validation
    if (!username || !clues || !answer) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (!Array.isArray(clues) || clues.length !== 5) {
      return res.status(400).json({ message: 'Exactly 5 clues are required' });
    }

    const quiz = {
      username,
      clues,
      answer,
      createdAt: new Date(),
    };

    const result = await collection.insertOne(quiz);
    res.status(201).json({ 
      message: 'Quiz created successfully', 
      quizId: result.insertedId 
    });
  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({ message: 'Failed to create quiz' });
  }
});

// Delete a quiz
app.delete('/api/quizzes/:id', async (req, res) => {
  try {
    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({ message: 'Failed to delete quiz' });
  }
});

// Start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});