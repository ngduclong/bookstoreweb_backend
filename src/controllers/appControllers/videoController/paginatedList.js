const { migrate } = require('./migrate');

const mongoose = require('mongoose');
const ClientModel = mongoose.model('Client');
const ClientGroupModel = mongoose.model('ClientGroup');
const CenterModel = mongoose.model('Center');
const BookstoreModel = mongoose.model('Bookstore');
const UserModel = mongoose.model('User');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');

const paginatedList = async (Model, req, res) => {
  const code = req.params.code == 'all' ? '' : Texts.parseCode(req.params.code);
  
  let { page, limit, items, sortBy = 'created', sortValue = -1, filter, equal, q, fields } = req.body;
  sortBy = Models.parseSortBy(sortBy);
  page = page || 1;
  limit = parseInt(items) || 10;
  const skip = page * limit - limit;

  fields = Models.getFilter(q, (fields ? fields.split(',').map(x => x.trim()) : []));
  let sorts = Models.getSorts(sortBy, sortValue);

  if (code)
    fields['centerInfo.code'] = code;

  const query = [
    {
      $lookup: {
        from: UserModel.collection.name,
        localField: 'createdBy',
        foreignField: '_id',
        as: 'createdByInfo'
      }
    },
    {
      $unwind: {
        path: '$createdByInfo',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: UserModel.collection.name,
        localField: 'updatedBy',
        foreignField: '_id',
        as: 'updatedByInfo'
      }
    },
    {
      $unwind: {
        path: '$updatedByInfo',
        preserveNullAndEmptyArrays: true
      }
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
    {
      $lookup: {
        from: CenterModel.collection.name,
        localField: 'bookstoreInfo.center',
        foreignField: '_id',
        as: 'bsCenterInfo'
      }
    },
    {
      $unwind: {
        path: '$bsCenterInfo',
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
    {
      $lookup: {
        from: ClientModel.collection.name,
        localField: 'clientGroupInfo.clients',
        foreignField: '_id',
        as: 'clientGroup_clientInfo'
      }
    },
    {
      $unwind: {
        path: '$clientGroup_clientInfo',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: BookstoreModel.collection.name,
        localField: 'clientGroup_clientInfo.bookstore',
        foreignField: '_id',
        as: 'clientGroup_bookstoreInfo'
      }
    },
    {
      $unwind: {
        path: '$clientGroup_bookstoreInfo',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: CenterModel.collection.name,
        localField: 'clientGroup_bookstoreInfo.center',
        foreignField: '_id',
        as: 'clientGroup_bsCenterInfo'
      }
    },
    {
      $unwind: {
        path: '$clientGroup_bsCenterInfo',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: { ...fields }
    }
  ];

  const pipeline = [
    {
      $match: {
        removed: false,
        // name: { $ne: 'Default'},
      },
    },
    {
      $facet: {
          result: [
          ...query,
          {
            $group: {
              _id: '$_id',
              enabled: { $first: '$enabled' },
              name: { $first: '$name' },
              url: { $first: '$url' },
              description: { $first: '$description' },
              expiredDate: { $first: '$expiredDate' },
              scale: { $first: '$scale' },
              priority: { $first: '$priority' },
              isConvert: { $first: '$isConvert' },
              created: { $first: '$created' },
              updated: { $first: '$updated' },
              keyword: { $first: '$keyword' },
              createdBy: {
                $first: {
                  _id: '$createdByInfo._id',
                  name: '$createdByInfo.name',
                  enabled: '$createdByInfo.enabled',
                  removed: '$createdByInfo.removed',
                }
              },
              updatedBy: {
                $first: {
                  _id: '$updatedByInfo._id',
                  name: '$updatedByInfo.name',
                  enabled: '$updatedByInfo.enabled',
                  removed: '$updatedByInfo.removed',
                }
              },
              center: {
                $first: {
                  _id: '$centerInfo._id',
                  name: '$centerInfo.name',
                  code: '$centerInfo.code',
                  enabled: '$centerInfo.enabled',
                  removed: '$centerInfo.removed',
                }
              },
              clients: {
                $addToSet: {
                  _id: '$clientInfo._id',
                  name: '$clientInfo.name',
                  code: '$clientInfo.code',
                  // serial: '$clientInfo.serial',
                  // volume: '$clientInfo.volume',
                  // info: '$clientInfo.info',
                  // online: '$clientInfo.online',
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
              },
              clientGroups: {
                $addToSet: {
                  _id: '$clientGroupInfo._id',
                  name: '$clientGroupInfo.name',
                  code: '$clientGroupInfo.code',
                  enabled: '$clientGroupInfo.enabled',
                  removed: '$clientGroupInfo.removed',
                  // clients: {
                  //   _id: '$clientGroup_clientInfo._id',
                  //   name: '$clientGroup_clientInfo.name',
                  //   code: '$clientGroup_clientInfo.code',
                  //   serial: '$clientGroup_clientInfo.serial',
                  //   volume: '$clientGroup_clientInfo.volume',
                  //   info: '$clientGroup_clientInfo.info',
                  //   online: '$clientGroup_clientInfo.online',
                  //   enabled: '$clientGroup_clientInfo.enabled',
                  //   removed: '$clientGroup_clientInfo.removed',
                  //   bookstore: {
                  //     _id: '$clientGroup_bookstoreInfo._id',
                  //     name: '$clientGroup_bookstoreInfo.name',
                  //     code: '$clientGroup_bookstoreInfo.code',
                  //     enabled: '$clientGroup_bookstoreInfo.enabled',
                  //     removed: '$clientGroup_bookstoreInfo.removed',
                  //     center: {
                  //       _id: '$clientGroup_bsCenterInfo._id',
                  //       name: '$clientGroup_bsCenterInfo.name',
                  //       code: '$clientGroup_bsCenterInfo.code',
                  //       enabled: '$clientGroup_bsCenterInfo.enabled',
                  //       removed: '$clientGroup_bsCenterInfo.removed',
                  //     }
                  //   }
                  // }
                }
              }
            }
          },
          ...sorts,
          {
            $skip: skip
          },
          {
            $limit: limit
          }
        ],
        count: [
          ...query,
          {
            $group: {
              _id: '$_id',
            },
          },
          {
            $count: "totalCount"
          }
        ]
      }
    }
  ];

  const aggregationResult = await Model.aggregate(pipeline);

  const result = aggregationResult[0].result;
  const count = aggregationResult[0].count[0]?.totalCount ?? 0;

  // Calculating total pages
  const pages = Math.ceil(count / limit);
  const pagination = { page, pages, count };

  return res.status(200).json(Reponses.success(result.map((x) => migrate(x)), pagination));
};

module.exports = paginatedList;
