const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  path: { type: String, required: true, unique: true }, // e.g., "src/index.js" or "src/components"
  type: { type: String, enum: ['file', 'folder'], required: true },
  content: { type: String, default: '' }, // Empty for folders, text for files
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('File', FileSchema);