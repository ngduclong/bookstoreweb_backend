const { migrate } = require('./migrate');

const mongoose = require('mongoose');
const ClientModel = mongoose.model('Client');
const CenterModel = mongoose.model('Center');
const BookstoreModel = mongoose.model('Bookstore');

const { Texts, Reponses } = require('@/helpers');
const { Models } = require('@/models/utils/models');

const listAll = async (Model, req, res) => {
  const code = req.params.code == 'all' ? '' : Texts.parseCode(req.params.code);

  let centerFilter = {};
  if (code){
    const centerItem = Models.parseCenter(await Models.getItemByCode(CenterModel, code));
    if(centerItem){
      centerFilter['center'] = Models.parseObjectId(centerItem.id);
    }
  }

  const pipeline = [
    {
      $match: {
        ...centerFilter,
        // enabled: true,
        removed: false,
        // code: { $ne: 'DEFAULT'},
      },
    },
    {
      $lookup: {
        from: CenterModel.collection.name,
        localField: 'center',
        foreignField: '_id',
        as: 'centerInfo'
      }
    },
    {
      $unwind: {
        path: '$centerInfo',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: ClientModel.collection.name,
        localField: 'clients',
        foreignField: '_id',
        as: 'clientInfo'
      }
    },
    {
      $unwind: {
        path: '$clientInfo',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: BookstoreModel.collection.name,
        localField: 'clientInfo.bookstore',
        foreignField: '_id',
        as: 'bookstoreInfo'
      }
    },
    {
      $unwind: {
        path: '$bookstoreInfo',
        preserveNullAndEmptyArrays: true
      }
    },
    // {
    //   $lookup: {
    //     from: CenterModel.collection.name,
    //     localField: 'bookstoreInfo.center',
    //     foreignField: '_id',
    //     as: 'bsCenterInfo'
    //   }
    // },
    // {
    //   $unwind: {
    //     path: '$bsCenterInfo',
    //     preserveNullAndEmptyArrays: true
    //   }
    // },
    {
      $match: { 
        // 'bookstoreInfo.enabled': true,
        // 'bookstoreInfo.removed': false,
        // 'bsCenterInfo.enabled': true,
        // 'bsCenterInfo.removed': false,
      }
    },
    {
      $group: {
        _id: '$_id',
        enabled: { $first: '$enabled' },
        name: { $first: '$name' },
        code: { $first: '$code' },
        // info: { $first: '$info' },
        // serial: { $first: '$serial' },
        // volume: { $first: '$volume' },
        // online: { $first: '$online' },
        created: { $first: '$created' },
        keyword: { $first: '$keyword' },
        center: {
          $first: {
            _id: '$centerInfo._id',
            name: '$centerInfo.name',
            code: '$centerInfo.code',
            keyword: '$centerInfo.keyword',
            enabled: '$centerInfo.enabled',
            removed: '$centerInfo.removed',
          }
        },
        clients: {
          $addToSet: {
            _id: '$clientInfo._id',
            name: '$clientInfo.name',
            code: '$clientInfo.code',
            serial: '$clientInfo.serial',
            volume: '$clientInfo.volume',
            info: '$clientInfo.info',
            online: '$clientInfo.online',
            enabled: '$clientInfo.enabled',
            removed: '$clientInfo.removed',
            bookstore: {
              _id: '$bookstoreInfo._id',
              name: '$bookstoreInfo.name',
              code: '$bookstoreInfo.code',
              enabled: '$bookstoreInfo.enabled',
              removed: '$bookstoreInfo.removed',
              center: {
                _id: '$bsCenterInfo._id',
                name: '$bsCenterInfo.name',
                code: '$bsCenterInfo.code',
                enabled: '$bsCenterInfo.enabled',
                removed: '$bsCenterInfo.removed',
              }
            }
          }
        }
      }
    },
    {
      $sort: { created: -1 }
    },
  ];

  const result = await Model.aggregate(pipeline);

  return res.status(200).json(Reponses.success(result.map((x) => migrate(x, true))));
};

module.exports = listAll;
