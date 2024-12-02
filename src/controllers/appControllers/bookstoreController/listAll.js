const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const CenterModel = mongoose.model('Center');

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
    {
      $match: { 
        // 'centerInfo.enabled': true,
        'centerInfo.removed': false,
        ...fields
      }
    },
    {
      $sort: { code: -1 }
    },
    {
      $project: {
        _id: 1,
        enabled: 1,
        name: 1,
        code: 1,
        created: 1,
        keyword: 1,
        center: {
          _id: '$centerInfo._id',
          name: '$centerInfo.name',
          code: '$centerInfo.code',
          keyword: '$centerInfo.keyword',
          enabled: '$centerInfo.enabled',
          removed: '$centerInfo.removed',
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
