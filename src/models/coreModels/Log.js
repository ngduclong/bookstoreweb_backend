const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  removed: {
    type: Boolean,
    default: false,
  },

  model: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: false,
  },
  
  Center: { type: mongoose.Schema.ObjectId, ref: 'Center' },
  Bookstore: { type: mongoose.Schema.ObjectId, ref: 'Bookstore' },
  Client: { type: mongoose.Schema.ObjectId, ref: 'Client' },
  ClientGroup: { type: mongoose.Schema.ObjectId, ref: 'ClientGroup' },
  Video: { type: mongoose.Schema.ObjectId, ref: 'Video' },
  Role: { type: mongoose.Schema.ObjectId, ref: 'Role' },
  User: { type: mongoose.Schema.ObjectId, ref: 'User' },
  FhubTv: { type: mongoose.Schema.ObjectId, ref: 'FhubTv' },
  Setting: { type: mongoose.Schema.ObjectId, ref: 'Setting' },

  value: {
    type: String,
    required: false,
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
  createdBy: { type: mongoose.Schema.ObjectId, ref: 'User' },
});

schema.plugin(require('mongoose-autopopulate'));

module.exports = mongoose.model('Log', schema);
