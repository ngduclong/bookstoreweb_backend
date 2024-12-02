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
  url: {
    type: String,
    trim: true,
    required: false,
  },
  description: {
    type: String,
    trim: true,
    required: false,
  },
  priority: {
    type: Number,
    default: 100,
    required: false,
  },
  scale: {
    type: Number,
    required: false,
  },
  clients: [{ type: mongoose.Schema.ObjectId, ref: 'Client' }],
  clientGroups: [{ type: mongoose.Schema.ObjectId, ref: 'ClientGroup' }],
  
  center: { type: mongoose.Schema.ObjectId, ref: 'Center', required: true },
  
  expiredDate: { type: Date },
  isConvert: {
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

schema.plugin(require('mongoose-autopopulate'));
module.exports = mongoose.model('Video', schema);
