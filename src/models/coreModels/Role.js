const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const roleSchema = new Schema({
  removed: {
    type: Boolean,
    default: false,
  },
  enabled: {
    type: Boolean,
    default: false,
  },

  name: { type: String, required: true },
  code: {
    type: String,
    required: true,
  },

  isShowFhubTv: { type: Boolean, default: false,},
  isFhubTvEditer: { type: Boolean, default: false,},

  isShowAutoTv: { type: Boolean, default: false,},
  isClientEditer: { type: Boolean, default: false,},
  isClientGroupEditer: { type: Boolean, default: false,},
  isVideoEditer: { type: Boolean, default: false,},
  
  centers: [{ type: mongoose.Schema.ObjectId, ref: 'Center' }],
  bookstores: [{ type: mongoose.Schema.ObjectId, ref: 'Bookstore' }],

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

module.exports = mongoose.model('Role', roleSchema);
