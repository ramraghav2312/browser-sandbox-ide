const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const File = require('./models/File');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('🌿 MongoDB connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// --- API ROUTES FOR FILE CRUD ---

// 1. Get all files (Load project state on session startup)
app.get('/api/files', async (req, res) => {
  try {
    const files = await File.find({});
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching files', error });
  }
});

// 2. Create a file or folder
app.post('/api/files', async (req, res) => {
  const { name, path, type, content } = req.body;
  try {
    const newFile = new File({ name, path, type, content });
    await newFile.save();
    res.status(201).json(newFile);
  } catch (error) {
    res.status(400).json({ message: 'Error creating file/folder', error });
  }
});

// 3. Update file content (Auto-save/Sync)
app.put('/api/files', async (req, res) => {
  const { path, content } = req.body;
  try {
    const updatedFile = await File.findOneAndUpdate(
      { path: req.body.path },
      { content: req.body.content },
      { returnDocument: 'after' }
    );
    if (!updatedFile) return res.status(404).json({ message: 'File not found' });
    res.json(updatedFile);
  } catch (error) {
    res.status(400).json({ message: 'Error updating file', error });
  }
});

// 4. Delete a file or folder (and its nested contents)
app.delete('/api/files', async (req, res) => {
  const { path } = req.body;
  try {
    // If it's a folder, we want to delete it and everything inside it
    // Using a regular expression to match anything starting with this path
    const pathRegex = new RegExp(`^${path}`);
    await File.deleteMany({ path: pathRegex });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Error deleting files', error });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});