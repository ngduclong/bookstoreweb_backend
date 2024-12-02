const { migrate } = require('./migrate');

const mongoose = require('mongoose');
const ClientModel = mongoose.model('Client');
const CenterModel = mongoose.model('Center');
const BookstoreModel = mongoose.model('Bookstore');

const { Texts, Reponses } = require('@/helpers');

const listAll = async (Model, req, res) => {
  const code = req.params.code == 'all' ? '' : Texts.parseCode(req.params.code);

  let fields = {};
  if (code)
    fields['centerInfo.code'] = code;

  const pipeline = [
    {
      $match: {
        // enabled: true,
        removed: false,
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
    // Clients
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
    // Clients Group
    {
      $lookup: {
        from: ClientGroupModel.collection.name,
        localField: 'clientGroups',
        foreignField: '_id',
        as: 'clientGroupInfo'
      }
    },
    {
      $unwind: {
        path: '$clientGroupInfo',
        preserveNullAndEmptyArrays: true
      }
    },
    // {
    //   $lookup: {
    //     from: ClientModel.collection.name,
    //     localField: 'clientGroupInfo.clients',
    //     foreignField: '_id',
    //     as: 'clientGroup_clientInfo'
    //   }
    // },
    // {
    //   $unwind: {
    //     path: '$clientGroup_clientInfo',
    //     preserveNullAndEmptyArrays: true
    //   }
    // },
    // {
    //   $lookup: {
    //     from: BookstoreModel.collection.name,
    //     localField: 'clientGroup_clientInfo.bookstore',
    //     foreignField: '_id',
    //     as: 'clientGroup_bookstoreInfo'
    //   }
    // },
    // {
    //   $unwind: {
    //     path: '$clientGroup_bookstoreInfo',
    //     preserveNullAndEmptyArrays: true
    //   }
    // },
    // {
    //   $lookup: {
    //     from: CenterModel.collection.name,
    //     localField: 'clientGroup_bookstoreInfo.center',
    //     foreignField: '_id',
    //     as: 'clientGroup_bsCenterInfo'
    //   }
    // },
    // {
    //   $unwind: {
    //     path: '$clientGroup_bsCenterInfo',
    //     preserveNullAndEmptyArrays: true
    //   }
    // },
    {
      $match: { 
        // 'centerInfo.enabled': true,
        'centerInfo.removed': false,
        ...fields
      }
    },
    {
      $sort: { name: -1 }
    },
    {
      $group: {
        _id: '$_id',
        enabled: { $first: '$enabled' },
        name: { $first: '$name' },
        url: { $first: '$url' },
        description: { $first: '$description' },
        priority: { $first: '$priority' },
        expiredDate: { $first: '$expiredDate' },
        scale: { $first: '$scale' },
        created: { $first: '$created' },
        keyword: { $first: '$keyword' },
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
                _id: '$centerInfo._id',
                name: '$centerInfo.name',
                code: '$centerInfo.code',
                enabled: '$centerInfo.enabled',
                removed: '$centerInfo.removed',
              }
            }
          }
        },
        clientGroups: {
          $addToSet: {
            _id: '$clientGroupInfo._id',
            name: '$clientGroupInfo.name',
            code: '$clientGroupInfo.code',
            enabled: '$clientGroupInfo.enabled',
            removed: '$clientGroupInfo.removed',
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
