const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  enabled: {
    type: Boolean,
    default: false,
  },

  email: {
    type: String,
    lowercase: true,
    trim: true,
    required: true,
  },
  name: { type: String, required: true },
  photo: {
    type: String,
    trim: true,
  },

  userId: { type: String, required: false },
  roles: [{ type: mongoose.Schema.ObjectId, ref: 'Role' }],
  
  isAdmin: {
    type: Boolean,
    default: false,
  },
  
  keyword: {
    type: String,
    required: false,
  },
  keywordShort: {
    type: String,
    required: false,
  },
  created: {
    type: Date,
    default: Date.now,
  },
  updated: {
    type: Date,
    default: Date.now,
  },
  createdBy: { type: mongoose.Schema.ObjectId, ref: 'User' },
  updatedBy: { type: mongoose.Schema.ObjectId, ref: 'User' },
});

module.exports = mongoose.model('User', userSchema);
