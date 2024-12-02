const { status } = require('@/locale/translation/en_us');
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
  code: {
    type: String,
    required: true,
  },
  serial: {
    type: String,
    required: false,
  },
  volume: {
    type: Number,
    required: true,
  },
  enviroment: {
    type: String,
    required: false,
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

module.exports = mongoose.model('Client', schema);
