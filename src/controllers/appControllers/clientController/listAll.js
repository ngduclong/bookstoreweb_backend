const { migrate } = require('./migrate');

const mongoose = require('mongoose');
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
        from: BookstoreModel.collection.name,
        localField: 'bookstore',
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
    {
      $lookup: {
        from: CenterModel.collection.name,
        localField: 'bookstoreInfo.center',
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
      $match: { 
        // 'bookstoreInfo.enabled': true,
        'bookstoreInfo.removed': false,
        // 'centerInfo.enabled': true,
        'centerInfo.removed': false,
        ...fields
      }
    },
    {
      $sort: { name: -1 }
    },
    {
      $project: {
        _id: 1,
        enabled: 1,
        name: 1,
        code: 1,
        serial: 1,
        info: 1,
        volume: 1,
        enviroment: 1,
        online: 1,
        created: 1,
        keyword: 1,
        bookstore: {
          _id: '$bookstoreInfo._id',
          name: '$bookstoreInfo.name',
          code: '$bookstoreInfo.code',
          keyword: '$bookstoreInfo.keyword',
          enabled: '$bookstoreInfo.enabled',
          removed: '$bookstoreInfo.removed',
          center: {
            _id: '$centerInfo._id',
            name: '$centerInfo.name',
            code: '$centerInfo.code',
            keyword: '$centerInfo.keyword',
            enabled: '$centerInfo.enabled',
            removed: '$centerInfo.removed',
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
