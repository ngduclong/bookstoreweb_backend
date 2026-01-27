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
    required: true,
  },
  serial: {
    type: String,
    required: false,
  },
  uptimeMins: {
    type: Number,
    required: false,
  },
  uptime: {
    type: String,
    required: false,
  },
  videoFiles: {
    type: String,
    required: false,
  },
  videoSize: {
    type: Number,
    required: false,
  },
  description: {
    type: String,
    trim: true,
    required: false,
  },
  isHorizontal: {
    type: Boolean,
    default: false,
  },
  isLock: {
    type: Boolean,
    default: false,
  },
  isAutoShutdown: {
    type: Boolean,
    default: false,
  },
  bookstore: { type: mongoose.Schema.ObjectId, ref: 'Bookstore' },
  
  keyword: {
    type: String,
    required: false,
  },
  keywordShort: {
    type: String,
    required: false,
  },
  info: {
    type: String,
    required: false,
  },
  action: {
    type: String,
    required: false,
  },
  online: {
    type: Date,
    default: new Date('2020-01-01'),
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

module.exports = mongoose.model('FhubTv', schema);
