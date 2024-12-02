const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  enabled: {
    type: Boolean,
    default: true,
  },
  name: {
    type: String,
    trim: true,
    required: true,
  },

  code: {
    type: String,
    trim: true,
    required: true,
  },
  clients: [{ type: mongoose.Schema.ObjectId, ref: 'Client'}],
  
  center: { type: mongoose.Schema.ObjectId, ref: 'Center', required: true },
  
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

// schema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('ClientGroup', schema);
