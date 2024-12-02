
const mongoose = require('mongoose');

const { Networks, Texts } = require('@/helpers');

const bcrypt = require('bcryptjs');
const { generate: uniqueId } = require('shortid');

exports.UserUtils = {

  validatePassword: function(password, require = false){
    if (!password && require)
      return 'Password can\'t empty';

    if (password){
      if (password.length < 6)
        return 'The password needs to be at least 6 characters long.';
    }
    
    if(password != Texts.normalizePassword(password))
      return 'Password invalid';

    return '';
  },

  updatePassword: async function(id, password){
    const msg = this.validatePassword(password);
    if (msg)
      return msg;

    // -------------------Update Password-------------------
    const salt = uniqueId();
    const passwordHash = bcrypt.hashSync(salt + password);
    const UserPasswordData = {
      password: passwordHash,
      salt: salt,
    };
    
    const Model = mongoose.model('UserPassword');
    const result = await Model.findOneAndUpdate(
      { user: id, removed: false },
      { $set: UserPasswordData },
      {
        new: true, // return the new result instead of the old one
      }
    ).exec();

    if(!result)
      return 'Change password failed';

    return '';
  },
  
  createPassword: async function(id, password){
    const msg = this.validatePassword(password, true);
    if (msg)
      return msg;

    // check user id
    const User = mongoose.model('User');
    const itemUser = await User.findOne({
      _id: id
    });
    
    if (!itemUser)
      return 'User not exist';

    // -------------------Create Password-------------------
    const salt = uniqueId();
    const passwordHash = bcrypt.hashSync(salt + password);

    const body = {
      password: passwordHash,
      emailVerified: true,
      salt: salt,
      user: id,
    };
    
    const Model = mongoose.model('UserPassword');
    const result = await new Model({
      ...body,
    }).save();
    
    if(!result)
      return 'Create password failed';

    return '';
  },
  
  getUserById: async function(id){
    const UserModel = mongoose.model('User');
    const RoleModel = mongoose.model('Role');
    const CenterModel = mongoose.model('Center');

    const result = await UserModel.aggregate([
      {
        $match: {
          _id: id,
          removed: false,
          enabled: true,
        }
      },
      {
        $lookup: {
          from: RoleModel.collection.name,
          localField: 'roles',
          foreignField: '_id',
          as: 'roleInfo'
        }
      },
      {
        $unwind: {
          path: '$roleInfo',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: CenterModel.collection.name,
          localField: 'roleInfo.centers',
          foreignField: '_id',
          as: 'roleCenterInfo'
        }
      },
      {
        $unwind: {
          path: '$roleCenterInfo',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $group: {
          _id: '$_id',
          enabled: { $first: '$enabled' },
          email: { $first: '$email' },
          name: { $first: '$name' },
          surname: { $first: '$surname' },
          created: { $first: '$created' },
          keyword: { $first: '$keyword' },
          isAdmin: { $first: '$isAdmin' },
          centers: {
            $addToSet: {
              _id: '$roleCenterInfo._id',
              name: '$roleCenterInfo.name',
              enabled: '$roleCenterInfo.enabled',
              removed: '$roleCenterInfo.removed',
            }
          }
        }
      }
    ]);

    return result;
  }
  
};