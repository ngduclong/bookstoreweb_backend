const { mongoose} = require('mongoose');

const { Networks, Texts, Dates } = require('@/helpers');

exports.Models = {
  

  isClientExist: async function(model, id = null, name = null, code = null, centerCode = '', bsCode = '', serial = null){
    if(!name && !code && !centerCode && !serial)
      return false;

    let fields = {};

    if (id){
      fields['_id'] = { '$ne' : this.parseObjectId(id) };
    }

    if(name || code || serial){
      fields['$or'] = [];

      if (name){
        fields.$or.push({ 'name': name });
      }

      if (code){
        fields.$or.push({ 'code': code });
      }

      if (serial){
        fields.$or.push({ 'serial': serial });
      }
    }
    

    const BookstoreModel = mongoose.model('Bookstore');
    const CenterModel = mongoose.model('Center');

    let joins = [];
    if (centerCode){
      bsFilter = [];
      if (bsCode)
        bsFilter.push({
          $match: { 
            'bookstoreInfo.code': bsCode, 
          }
        });

      joins.push(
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
        ...bsFilter,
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
            'centerInfo.code': centerCode, 
          }
        }
      );
    }

    const pipeline = [
      {
        $match: {
          removed: false,
          ...fields,
        },
      },
      ...joins,
      {
        $project: {
          _id: 1
        }
      }
    ];

    const result = await model.aggregate(pipeline);

    return (result.length > 0);
  },
  
  isClientGroupExist: async function(model, id = null, name = null, code = null, centerId = ''){
    if(!name && !code && !centerCode)
      return false;

    let fields = {};

    if (id){
      fields['_id'] = { '$ne' : this.parseObjectId(id) };
    }
    
    if (centerId){
      fields['center'] = this.parseObjectId(centerId);
    }

    if(name || code){
      fields['$or'] = [];

      if (name){
        fields.$or.push({ 'name': name });
      }

      if (code){
        fields.$or.push({ 'code': code });
      }
    }
    
    const pipeline = [
      {
        $match: {
          removed: false,
          ...fields,
        },
      },
      {
        $project: {
          _id: 1
        }
      }
    ];

    const result = await model.aggregate(pipeline);

    return (result.length > 0);
  },
  
  isVideoExist: async function(model, id = null, name = null, url = null, centerCode = ''){
    if(!name && !url && !centerCode)
      return false;

    let fields = {};

    if (id){
      fields['_id'] = { '$ne' : this.parseObjectId(id) };
    }

    if(name || url){
      fields['$or'] = [];

      if (name){
        fields.$or.push({ 'name': name });
      }

      if (url){
        fields.$or.push({ 'url': url });
      }
    }
    
    const CenterModel = mongoose.model('Center');

    let joins = [];
    if (centerCode){

      joins.push(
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
            'centerInfo.code': centerCode, 
          }
        }
      );
    }

    const pipeline = [
      {
        $match: {
          removed: false,
          ...fields,
        },
      },
      ...joins,
      {
        $project: {
          _id: 1
        }
      }
    ];

    const result = await model.aggregate(pipeline);

    return (result.length > 0);
  },
  
  isItemExist: async function(model, id = null, name = null, code = null, email = null){
    if(!name && !code && !email)
      return false;
    
    
    let fields = {};
    if (id){
      fields['_id'] = { '$ne' : id };
    }

    if (name || code || email){
       fields['$or'] = [];

      if (name){
        fields.$or.push({ ['name']: name });
      }

      if (code){
        fields.$or.push({ ['code']: code });
      }

      if (email){
        fields.$or.push({ ['email']: email });
      }
      
      const item = await model.findOne({...fields , removed: false});

      return item ? true : false;
    }
    
    return false;
  },
  
  //------------------------------  NAME
  isNameExist: async function(model, id, name = null){
    if (!name)
      return false;

    let fields = {};
    if (id){
      fields['_id'] = { '$ne' : id };
    }

    try {
      const item = await model.findOne({...fields, name: name, removed: false});
      return item ? true : false;
    } catch(ex) {}

    return false;
  },
  
  //------------------------------  CODE
  isCodeExist: async function(model, id, code){
    if (!code)
      return false;

    let fields = {};
    if (id){
      fields['_id'] = { '$ne' : id };
    }

    try {
      const item = await model.findOne({...fields, code: code, removed: false});
      return item ? true : false;
    } catch(ex) {}

    return false;
  },

  //------------------------------  EMAIL
  isEmailExist: async function(model, id, email){
    if (!code)
      return false;

    let fields = {};
    if (id){
      fields['_id'] = { '$ne' : id };
    }

    try {
      const item = await model.findOne({...fields, email: email, removed: false});
      return item ? true : false;
    } catch(ex) {}

    return false;
  },
  
  isBookstoreExist: async function(model, ids){
    if(!ids)
      return false;

    const items = await model.find({_id: { '$in' : ids } , removed: false});

    if (items.length != ids.length)
      return false;

    return true;
  },

  //------------------------------  Setting Key
  isSettingKeyExist: async function(model, id, settingKey){
    if (!settingKey)
      return false;

    let fields = {};
    if (id){
      fields['_id'] = { '$ne' : id };
    }

    try {
      const item = await model.findOne({...fields, settingKey: settingKey, removed: false});
      return item ? true : false;
    } catch(ex) {}

    return false;
  },

  //------------------------------  ITEM -----------------------------------
  getItems: async function(model, match = {}, populate = null){
    if (populate)
      return await model.find({...match, removed: false});
    else
      return await model.find({...match, removed: false}).populate(populate);
  },

  getItem: async function(model, match = {}, populate = null){
    if (populate)
      return await model.findOne({...match, removed: false}).populate(populate);
    else
      return await model.findOne({...match, removed: false});
  },

  getItemById: async function(model, id, populate = null){
    return await this.getItem(model, {_id: id}, populate);
  },

  getItemByCode: async function(model, code, populate = null){
    return await this.getItem(model, {code: code}, populate);
  },

  isExistIds: async function(model, ids){
    if (!ids){
      return '';
    }
    
    if (ids.length == 0){
      return '';
    }

    try {
      const idsExist = await model.find({
        removed: false,
        _id: { $in: ids },
      }).exec();

      const result = await Promise.all(idsExist);
      if(result.length != ids.length){
        return `${model.modelName} not exist`;
      }
    } catch (ex){
      return `${model.modelName} not exist`;
    }

    return '';
  },
  
  //------------------------------  GET PLAYLIST -----------------------------------
  getPlayList: async function (bookstoreCode, clientCode, centerCode = null, clientGroupCode = null, isShowDesc = false) {
    const ClientModel = mongoose.model('Client');
    const ClientGroupModel = mongoose.model('ClientGroup');
    const BookstoreModel = mongoose.model('Bookstore');
    const CenterModel = mongoose.model('Center');

    let centerId = null;
    let bookstoreId = null;
    let clientId = null; 
    let clientGroupId = null; 
    let volume = 2;

    if (bookstoreCode){
      const populate = {
        path: 'center',
        select: 'name code enabled removed',
      };
      const item = this.parseBookstore(await this.getItemByCode(BookstoreModel, bookstoreCode, populate));
      if (item?.enabled){
        centerId = item.center.id;
        bookstoreId = item.id;
      }
    }

    // get Client Id
    if (clientCode && bookstoreId) {
      const item = this.parseClient(await this.getItem(ClientModel, {
        bookstore: bookstoreId,
        code: clientCode,
        enabled: true,
      }));

      if (item){
        volume = item.volume;
        clientId = item.id;
      }
    }

    if (clientCode && !clientId)
      return [];

    // ----------------------------------- CLIENT RESULT --------------------------------
    if (clientId) {
      return await this.getPlayListByClientId(clientId, volume, isShowDesc);
    }
    // -----------------------------------------------------------------------------------

    if (centerCode && !centerId){
      const item = this.parseCenter(await this.getItemByCode(CenterModel, centerCode));
      if (item?.enabled){
        centerId = item.id;
      }
    }

    // get Client Group Id
    if (clientGroupCode && centerId) {
      const item = this.parseClientGroup(await this.getItem(ClientGroupModel, {
        center: centerId,
        code: clientGroupCode,
        enabled: true,
      }));

      if (item){
        clientGroupId = item.id;
      }
    }

    if (clientGroupCode && !clientGroupId)
      return [];

    // ----------------------------------- CLIENT GROUP RESULT --------------------------------
    if (clientGroupId) {
      return await this.getPlayListByGroup(clientGroupId, volume, isShowDesc);
    }
    // -----------------------------------------------------------------------------------

    return [];
  },

  getPlayListByClientId: async function (clientId, volume = 2, isShowDesc = false) {
    const Model = mongoose.model('Video');
    const ClientGroupModel = mongoose.model('ClientGroup');

    let filter = [];
    let descField = isShowDesc ? {description: { $first: '$description' }} : {};

    filter.push({
      $match: {
        $or: [
          { clients: this.parseObjectId(clientId) },
          { 
            $and: [
              { "groupInfo.clients": this.parseObjectId(clientId) },
              { "groupInfo.enabled": true }
            ]
          }
        ]}
      },
    );
    
    const pipeline = [
      {
        $match: {
          removed: false,
          enabled: true,
          $or: [
            { 'expiredDate': null },
            { 'expiredDate': { $gte: new Date() } },
          ]
        },
      },
      {
        $lookup: {
          from: ClientGroupModel.collection.name,
          localField: 'clientGroups',
          foreignField: '_id',
          as: 'groupInfo'
        }
      },
      {
        $unwind: {
          path: '$groupInfo',
          preserveNullAndEmptyArrays: true
        }
      },
      ...filter,
      {
        $addFields: {
          volume: volume
        }
      },
      {
        $group: {
          _id: '$_id',
          name: { $first: '$name' },
          url: { $first: '$url' },
          priority: { $first: '$priority' },
          volume: { $first: '$volume' },
          scale: { $first: '$scale' },
          isConvert: { $first: '$isConvert' },
          created: { $first: '$created' },
          ...descField
        }
      },
      {
        $sort:{ priority: 1,  created: 1 }
      },
    ];

    let migrateData = (await Model.aggregate(pipeline)).map((x) => this.parseVideo(x))

    // if (migrateData.length){
    //   let uniqueUrls = new Set();
    //   migrateData = migrateData.filter(x => {
    //     if (!uniqueUrls.has(x.url)) {
    //       uniqueUrls.add(x.url);
    //       return true;
    //     }
    //     return false;
    //     })
    //     .sort((a, b) => {
    //       if (a.priority !== b.priority) {
    //         return a.priority - b.priority;
    //       }
    //       const dateA = new Date(a.created);
    //       const dateB = new Date(b.created);
    //       return dateB - dateA;
    //     });
    // }

    return migrateData;
  },
  
  getPlayListByGroup: async function (clientGroupId, volume = 2, isShowDesc = false) {
    const Model = mongoose.model('Video');
    let descField = isShowDesc ? {description: { $first: '$description' }} : {};
    
    const pipeline = [
      {
        $match: {
          removed: false,
          enabled: true,
          clientGroups: this.parseObjectId(clientGroupId),
          $or: [
            { 'expiredDate': null },
            { 'expiredDate': { $gte: new Date() } },
          ]
        },
      },
      {
        $addFields: {
          volume: volume
        }
      },
      {
        $group: {
          _id: '$_id',
          name: { $first: '$name' },
          url: { $first: '$url' },
          priority: { $first: '$priority' },
          volume: { $first: '$volume' },
          scale: { $first: '$scale' },
          isConvert: { $first: '$isConvert' },
          created: { $first: '$created' },
          ...descField
        }
      },
      {
        $sort:{ priority: 1,  created: 1  }
      },
    ];

    let migrateData = (await Model.aggregate(pipeline)).map((x) => this.parseVideo(x))

    // if (migrateData.length){
    //   let uniqueUrls = new Set();
    //   migrateData = migrateData.filter(x => {
    //     if (!uniqueUrls.has(x.url)) {
    //       uniqueUrls.add(x.url);
    //       return true;
    //     }
    //     return false;
    //     })
    //     .sort((a, b) => {
    //       if (a.priority !== b.priority) {
    //         return a.priority - b.priority;
    //       }
    //       const dateA = new Date(a.created);
    //       const dateB = new Date(b.created);
    //       return dateB - dateA;
    //     });
    // }
      

    return migrateData;
  },

  getPlayListDefault: async function (centerId = null, volume = 2, isShowDesc = false) {
    const Model = mongoose.model('Video');
    const ClientGroupModel = mongoose.model('ClientGroup');

    let filter = [];
    let descField = isShowDesc ? {description: { $first: '$description' }} : {};

    // --------------------- Get Videos in Default Group ---------------------
    let centerFilter = {};
    if (centerId)
      centerFilter['center'] = this.parseObjectId(centerId); // Filter video theo center

    filter.push({
      $match: { 
        ...centerFilter,
        'groupInfo.code': 'DEFAULT',
        'groupInfo.removed': false,
        'groupInfo.enabled': true, 
      }
    });
    
    const pipeline = [
      {
        $match: {
          removed: false,
          enabled: true,
          $or: [
            { 'expiredDate': null },
            { 'expiredDate': { $gte: new Date() } },
          ]
        },
      },
      {
        $lookup: {
          from: ClientGroupModel.collection.name,
          localField: 'clientGroups',
          foreignField: '_id',
          as: 'groupInfo'
        }
      },
      {
        $unwind: {
          path: '$groupInfo',
          preserveNullAndEmptyArrays: true
        }
      },
      ...filter,
      {
        $addFields: {
          volume: volume
        }
      },
      {
        $group: {
          _id: '$_id',
          name: { $first: '$name' },
          url: { $first: '$url' },
          priority: { $first: '$priority' },
          volume: { $first: '$volume' },
          scale: { $first: '$scale' },
          isConvert: { $first: '$isConvert' },
          created: { $first: '$created' },
          ...descField
        }
      },
      {
        $sort:{ priority: 1,  created: 1  }
      },
    ];

    let migrateData = (await Model.aggregate(pipeline)).map((x) => this.parseVideo(x))

    if (migrateData.length){
      let uniqueUrls = new Set();
      migrateData = migrateData.filter(x => {
        if (!uniqueUrls.has(x.url)) {
          uniqueUrls.add(x.url);
          return true;
        }
        return false;
        })
        .sort((a, b) => {
          if (a.priority !== b.priority) {
            return a.priority - b.priority;
          }
          const dateA = new Date(a.created);
          const dateB = new Date(b.created);
          
          return dateB - dateA;
        });
    }

    return migrateData;
  },

  // ----------------------------------- Get client by code  ----------------------------------------
  getClientInCenter: async function(clientCode, centerCode = null){
    if(!clientCode)
      return null;

    let fields = {
      'code': clientCode
    };

    const model = mongoose.model('Client');
    const BookstoreModel = mongoose.model('Bookstore');
    const CenterModel = mongoose.model('Center');

    let joins = [];
    if (centerCode){

      joins.push(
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
          $match: { 
            'bookstoreInfo.removed': false, 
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
            'centerInfo.code': centerCode, 
            'centerInfo.removed': false, 
          }
        }
      );
    }

    const pipeline = [
      {
        $match: {
          removed: false,
          ...fields,
        },
      },
      ...joins,
      {
        $project: {
          _id: 1,
          code: 1,
          enviroment: 1,
          bookstore: {
            _id: '$bookstoreInfo._id',
            code: '$bookstoreInfo.code',
            enable: '$bookstoreInfo.enable',
            center: {
              _id: '$centerInfo._id',
              code: '$centerInfo.code',
              enable: '$centerInfo.enable',
            }
          }
        }
      }
    ];

    const result = await model.aggregate(pipeline);

    return result.map((x) => this.parseClient(x));
  },

  // ----------------------------------- add log  ----------------------------------------

  addLog: async function(body){
    try {
      const Model = mongoose.model('Log');
      await new Model({
        ...body,
      }).save();
      
    } catch(err) {
      console.log(`addLog error : ${err}`);
    }
  },

  addLog: async function(ids, model, action, value, created, createdBy){
    if (!(ids?.length || 0)) return;

    const Model = mongoose.model('Log');
    try {
      const keyword = Texts.join([model, action, value]);
      let body = {
          'model': model,
          'action': action,
          'value': value,
          'created': created,
          'createdBy': createdBy,
          'keywordShort': keyword,
          'keyword': Texts.join([Dates.format(created, true), keyword]),
        };

      for (const model_id of ids) {
        body['Center'] = body['Bookstore'] = body['Client'] = body['ClientGroup'] = body['Video'] = body['Role'] = body['User'] = body['FhubTv'] = body['Setting'] = null;
        body[model] = model_id;

        await new Model({
          ...body,
        }).save();
      }
    } catch(err) {
      console.log(`addLog error : ${err}`);
    }
  },

  //------------------------------  PARSE -----------------------------------
  parseCenter: function (model) {
    if (!model) {
      return null;
    }
    if (model.removed) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.name !== 'undefined') { newData.name = model.name; }
    
    if (newData.id || newData.name) { 
      if (typeof model.code !== 'undefined') { newData.code = model.code; }
      if (typeof model.keyword !== 'undefined') { newData.keyword = model.keyword; }
      if (typeof model.enabled !== 'undefined') { newData.enabled = model.enabled; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }
      if (typeof model.updated !== 'undefined') { newData.updated= model.updated; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      if (typeof model.updatedBy !== 'undefined') { 
        newData.updatedBy = this.parseUser(model.updatedBy);
      }

      return newData;
    }

    return null;
  },

  parseBookstore: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }
    if (typeof model.name !== 'undefined') { newData.name = model.name; }

    if (newData.id || newData.name) { 
      if (typeof model.code !== 'undefined') { newData.code = model.code; }
      if (typeof model.keyword !== 'undefined') { newData.keyword = model.keyword; }
      if (typeof model.enabled !== 'undefined') { newData.enabled = model.enabled; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }
      if (typeof model.updated !== 'undefined') { newData.updated= model.updated; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      if (typeof model.updatedBy !== 'undefined') { 
        newData.updatedBy = this.parseUser(model.updatedBy);
      }

      if (typeof model.center !== 'undefined') { 
        newData.center = this.parseCenter(model.center); 
        if (typeof newData.center?.enabled !== 'undefined') { 
          if(isFlowEnabledChild && !newData.center?.enabled){
            newData.enabled = false;
          }
        }
      }

      return newData;
     }

    return null;
  },

  parseClient: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.name !== 'undefined') { newData.name = model.name; }
      
    if (newData.id || newData.name) { 
      if (typeof model.code !== 'undefined') { newData.code = model.code; }
      if (typeof model.volume !== 'undefined') { newData.volume = this.parseVolume(model.volume); }
      if (typeof model.enviroment !== 'undefined') { newData.enviroment = model.enviroment; }
      if (typeof model.serial !== 'undefined') { newData.serial = model.serial; }
      if (typeof model.info !== 'undefined') { newData.info = model.info; }
      if (typeof model.keyword !== 'undefined') { newData.keyword = model.keyword; }
      if (typeof model.enabled !== 'undefined') { newData.enabled = model.enabled; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }
      if (typeof model.updated !== 'undefined') { newData.updated= model.updated; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      if (typeof model.updatedBy !== 'undefined') { 
        newData.updatedBy = this.parseUser(model.updatedBy);
      }

      if (newData.id || typeof model.name !== 'undefined') {
        newData.isOnline = Networks.isOnline(model.online); 
        newData.lastOnlineTime = model.online;
      }
      
      if (typeof model.bookstore !== 'undefined') { 
        newData.bookstore = this.parseBookstore(model.bookstore, true);
        if (typeof newData.bookstore?.enabled !== 'undefined') { 
          if(isFlowEnabledChild && !newData.bookstore?.enabled){
            newData.enabled = false;
          }
        }
        
        if (typeof model.bookstore.center !== 'undefined') { 
          newData.center = this.parseCenter(model.bookstore.center);
        }
      }

      return newData;
    }

    return null;
  },

  parseClientGroup: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.name !== 'undefined') { newData.name = model.name; }
    
    if (newData.id || newData.name) { 
      if (typeof model.code !== 'undefined') { newData.code = model.code; }
      if (typeof model.keyword !== 'undefined') { newData.keyword = model.keyword; }
      if (typeof model.enabled !== 'undefined') { newData.enabled = model.enabled; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }
      if (typeof model.updated !== 'undefined') { newData.updated= model.updated; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      if (typeof model.updatedBy !== 'undefined') { 
        newData.updatedBy = this.parseUser(model.updatedBy);
      }
      
      if (typeof model.center !== 'undefined') { 
        newData.center = this.parseCenter(model.center); 
        if (typeof newData.center?.enabled !== 'undefined') { 
          if(isFlowEnabledChild && !newData.center?.enabled){
            newData.enabled = false;
          }
        }
      }

      if (typeof model.clients !== 'undefined') {
        newData.clients = [];
        for (const client of model.clients) {
          let item = this.parseClient(client, true);
          if (item) {
            newData.clients.push(item);
          }
        }
      }

      return newData;
    }

    return null;
  },

  parseVideo: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.name !== 'undefined') { newData.name = model.name; }
    
    if (newData.id || newData.name) { 
      if (typeof model.url !== 'undefined') { newData.url = model.url; }
      if (typeof model.description !== 'undefined') { newData.description = model.description; }
      if (typeof model.priority !== 'undefined') { newData.priority = this.parsePriority(model.priority); }
      if (typeof model.keyword !== 'undefined') { newData.keyword = model.keyword; }
      if (typeof model.volume !== 'undefined') { newData.volume = model.volume; }
      if (typeof model.scale !== 'undefined') { newData.scale = this.parseScale(model.scale); }
      if (typeof model.expiredDate !== 'undefined') { newData.expiredDate = Dates.parse(model.expiredDate, false, true); }
      if (typeof model.enabled !== 'undefined') { newData.enabled = model.enabled; }
      if (typeof model.isConvert !== 'undefined') { newData.isConvert = model.isConvert; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }
      if (typeof model.updated !== 'undefined') { newData.updated= model.updated; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      if (typeof model.updatedBy !== 'undefined') { 
        newData.updatedBy = this.parseUser(model.updatedBy);
      }

      if (typeof model.center !== 'undefined') { 
        newData.center = this.parseCenter(model.center); 
        if (typeof newData.center?.enabled !== 'undefined') { 
          if(isFlowEnabledChild && !newData.center?.enabled){
            newData.enabled = false;
          }
        }
      }

      if (typeof model.clients !== 'undefined') {
        newData.clients = [];
        for (const client of model.clients) {
          let item = this.parseClient(client, true);
          if (item) {
            newData.clients.push(item);
          }
        }
      }

      if (typeof model.clientGroups !== 'undefined') {
        newData.clientGroups = [];
        for (const clientGroup of model.clientGroups) {
          let item = this.parseClientGroup(clientGroup, true);
          if (item) {
            newData.clientGroups.push(item);
          }
        }
      }

      return newData;
    }
    
    return null;
  },
  
  parseRole: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.name !== 'undefined') { newData.name = model.name; }
    
    if (newData.id || newData.name) { 
      if (typeof model.code !== 'undefined') { newData.code = model.code; }
      if (typeof model.isShowFhubTv !== 'undefined') { newData.isShowFhubTv = model.isShowFhubTv; }
      if (typeof model.isFhubTvEditer !== 'undefined') { newData.isFhubTvEditer = model.isFhubTvEditer; }
      if (typeof model.isShowAutoTv !== 'undefined') { newData.isShowAutoTv = model.isShowAutoTv; }
      if (typeof model.isClientGroupEditer !== 'undefined') { newData.isClientGroupEditer = model.isClientGroupEditer; }
      if (typeof model.isClientEditer !== 'undefined') { newData.isClientEditer = model.isClientEditer; }
      if (typeof model.isVideoEditer !== 'undefined') { newData.isVideoEditer = model.isVideoEditer; }
      if (typeof model.keyword !== 'undefined') { newData.keyword = model.keyword; }
      if (typeof model.enabled !== 'undefined') { newData.enabled = model.enabled; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }
      if (typeof model.updated !== 'undefined') { newData.updated= model.updated; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      if (typeof model.updatedBy !== 'undefined') { 
        newData.updatedBy = this.parseUser(model.updatedBy);
      }

      if (typeof model.centers !== 'undefined') {
        newData.centers = [];
        for (const center of model.centers) {
          let item = this.parseCenter(center, true);
          if (item) {
            newData.centers.push(item);
          }
        }
      }
      
      if (typeof model.bookstores !== 'undefined') {
        newData.bookstores = [];
        for (const bookstore of model.bookstores) {
          let item = this.parseBookstore(bookstore, true);
          if (item) {
            newData.bookstores.push(item);
          }
        }
      }

      return newData;
    }
    
    return null;
  },
  
  parseUser: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.email !== 'undefined') { newData.email = model.email; }
    
    if (newData.id || newData.email) { 
      if (typeof model.name !== 'undefined') { newData.name = model.name; }
      if (typeof model.photo !== 'undefined') { newData.photo = model.photo; }
      if (typeof model.password !== 'undefined') { newData.password = model.password; }
      if (typeof model.isAdmin !== 'undefined') { newData.isAdmin = model.isAdmin; }
      if (typeof model.keyword !== 'undefined') { newData.keyword = model.keyword; }
      if (typeof model.enabled !== 'undefined') { newData.enabled = model.enabled; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }
      if (typeof model.updated !== 'undefined') { newData.updated= model.updated; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      if (typeof model.updatedBy !== 'undefined') { 
        newData.updatedBy = this.parseUser(model.updatedBy);
      }

      if (typeof model.roles !== 'undefined') {
        newData.roles = [];
        for (const role of model.roles) {
          let item = this.parseRole(role, true);
          if (item) {
            newData.roles.push(item);
          }
        }
      }

      return newData;
    }
    
    return null;
  },

  parseFhubTv: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.name !== 'undefined') { newData.name = model.name; }
      
    if (newData.id || newData.name) { 
      if (typeof model.enviroment !== 'undefined') { newData.enviroment = model.enviroment; }
      if (typeof model.serial !== 'undefined') { newData.serial = model.serial; }
      if (typeof model.description !== 'undefined') { newData.description = model.description; }
      if (typeof model.isHorizontal !== 'undefined') { newData.isHorizontal = model.isHorizontal; }
      if (typeof model.isLock !== 'undefined') { newData.isLock = model.isLock; }
      if (typeof model.isAutoShutdown !== 'undefined') { newData.isAutoShutdown = model.isAutoShutdown; }
      if (typeof model.info !== 'undefined') { newData.info = model.info; }
      if (typeof model.uptime !== 'undefined') { newData.uptime = model.uptime; }
      if (typeof model.videoFiles !== 'undefined') { newData.videoFiles = Texts.parseVideoFiles(model.videoFiles, false);}
      if (typeof model.videoSize !== 'undefined') { newData.videoSize = model.videoSize; }
      if (typeof model.action !== 'undefined') { newData.action = model.action; }
      if (typeof model.keyword !== 'undefined') { newData.keyword = model.keyword; }
      if (typeof model.enabled !== 'undefined') { newData.enabled = model.enabled; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }
      if (typeof model.updated !== 'undefined') { newData.updated= model.updated; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      if (typeof model.updatedBy !== 'undefined') { 
        newData.updatedBy = this.parseUser(model.updatedBy);
      }

      if (newData.id || typeof model.name !== 'undefined') {
        newData.isOnline = Networks.isOnline(model.online);
        newData.lastOnlineTime = model.online;
      }
      
      if (typeof model.bookstore !== 'undefined') { 
        newData.bookstore = this.parseBookstore(model.bookstore, true);
        if (typeof newData.bookstore?.enabled !== 'undefined') { 
          if(isFlowEnabledChild && !newData.bookstore?.enabled){
            newData.enabled = false;
          }
        }
        
        if (typeof model.bookstore.center !== 'undefined') { 
          newData.center = this.parseCenter(model.bookstore.center);
        }
      }

      return newData;
    }

    return null;
  },

  parseSetting: function (model, isFlowEnabledChild = false, unsetItemRemoved = true) {
    if (!model) {
      return null;
    }
    if (model.removed && unsetItemRemoved) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.settingKey !== 'undefined') { newData.settingKey = model.settingKey; }
    
    if (newData.id) { 
      if (typeof model.valueType !== 'undefined') { newData.valueType = model.valueType; }
      if (typeof model.settingValue !== 'undefined') { newData.settingValue = model.settingValue; }
      if (typeof model.keyword !== 'undefined') { newData.keyword = model.keyword; }
      if (typeof model.enabled !== 'undefined') { newData.enabled = model.enabled; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }
      if (typeof model.updated !== 'undefined') { newData.updated= model.updated; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      if (typeof model.updatedBy !== 'undefined') { 
        newData.updatedBy = this.parseUser(model.updatedBy);
      }

      return newData;
    }
    
    return null;
  },

  parseLog: function (model, isFlowEnabledChild = false) {
    if (!model) {
      return null;
    }
    if (model.removed) {
      return null;
    }

    let newData = {};
    if (model.id) {
      newData.id = model.id;
    } else if (model._id) {
      newData.id = model._id;
    }

    if (typeof model.model !== 'undefined') { newData.model = model.model; }
    if (typeof model.model_id !== 'undefined') { newData.model_id = model.model_id; }
    
    if (newData.id || newData.model_id) { 
      if (typeof model.action !== 'undefined') { newData.action = model.action; }
      if (typeof model.value !== 'undefined') { newData.value = model.value; }
      if (typeof model.created !== 'undefined') { newData.created = model.created; }

      if (typeof model.createdBy !== 'undefined') { 
        newData.createdBy = this.parseUser(model.createdBy);
      }
      
      switch(model.model){
        case "FhubTv":
          if (typeof model.FhubTv === 'object') { 
            let fhubTv = this.parseFhubTv(model.FhubTv, isFlowEnabledChild, false);
            newData.modelDetail = `${fhubTv.name} | ${fhubTv.serial}`;
          }
        break;
        case "Setting":
          if (typeof model.Setting === 'object') { 
            let setting = this.parseSetting(model.Setting, isFlowEnabledChild, false);
            newData.modelDetail = `${setting.settingKey} | ${setting.valueType} | ${setting.settingValue} | ${setting.enabled}`;
          }
        break;
      }
      

      return newData;
    }
    
    return null;
  },

  parseLogDetail: function (modelName, model) {

      if (typeof model === 'object'){
        switch(modelName){
          case "FhubTv":
            return `${model.name ?? ''} | ${model.serial ?? ''}`;
          case "Setting":
            return `${model.settingKey ?? ''} | ${model.valueType ?? ''} | ${model.settingValue ?? ''} | ${model.enabled}`;
            break;
        }
      }

      return '';
  },

  getFilter: function (value, fields = []) {
    let rs = {};

    value = Texts.parser(value);
    if (!value || !fields) {
      return {};
    }

    let keywords = value.split(',').map(x => x.trim());

    for (let field of fields) {
      field = Texts.parser(field);

      if (field.endsWith('keyword') || field.endsWith('keywordShort')) {
        if (typeof rs.$or == 'undefined')
          rs.$or = [];

        const strSplit = value.split(',').map(x => x.trim());
        if (strSplit.length == 1){
          rs.$or.push({ [field]: { $regex: new RegExp(value, 'i') } });
        } else{
          let strs = [];
          for (const str of strSplit){
            if (str.trim()){
              rs.$or.push({ [field]: { $regex: new RegExp(str, 'i') } });  
              // strs.push({ [field]: { $regex: new RegExp(Texts.normalize(str), 'i') } });  
            }
          }
          if (strs.length)
            rs.$or.push({ $and: strs });  

        }
        continue;
      }
      
      if (field == 'isAdmin') {
        let isAdmin = keywords.includes('admin');
        let isNotAdmin = keywords.includes('user');

        if (!(isAdmin && isNotAdmin)) {

          if (isAdmin) {
            rs['isAdmin'] = true;
            // rs.$or.push({ ['isAdmin']: true });
            value = value.replaceAll('admin', '');
          }

          if (isNotAdmin) {
            rs['isAdmin'] = false;
            // rs.$or.push({ ['isAdmin']: false });
            value = value.replaceAll('user', '');
          }
        }
        continue;
      }

      if (field == 'network') {
        let isSearchOnline = keywords.includes('online');
        let isSearchOffline = keywords.includes('offline');

        if (!(isSearchOnline && isSearchOffline)) {
          let onlineDate = Networks.onlineDate();

          if (isSearchOnline) {
            rs['online'] = { $gt: onlineDate };
            // rs.$or.push({ ['online']: { $gt: onlineDate } });
            value = value.replaceAll('online', '');
          }

          if (isSearchOffline) {
            rs['online'] = { $lt: onlineDate };
            // rs.$or.push({ ['online']: { $lt: onlineDate } });
            value = value.replaceAll('offline', '');
          }
        }
        continue;
      }
      

      if (field == 'expiredDate') {
        let isSearchValid = keywords.includes('valid');
        let isSearchExpired = keywords.includes('expired');

        if (!(isSearchValid && isSearchExpired)) {
          let now = new Date();

          if (isSearchValid) {
            if (typeof rs.$or == 'undefined')
              rs.$or = [];

            rs.$or.push({ $and: [
              { ['expiredDate']: null},
              { ['expiredDate']: { $gt: now } }
            ] }); 

            // rs.$or.push({ ['expiredDate']: null});
            // rs.$or.push({ ['expiredDate']: { $gt: now } });
            value = value.replaceAll('valid', '');
          }

          if (isSearchExpired) {
            rs['expiredDate'] = { $lt: now };
            // rs.$or.push({ ['expiredDate']: { $lt: now } });
            value = value.replaceAll('expired', '');
          }
        }
        continue;
      }

      if (field == 'uptime') {
        if (typeof rs.$or == 'undefined') rs.$or = [];
        
        rs.$or.push({
            'online': { $gt: Networks.onlineDate() },
            [field]: {$regex: new RegExp(value, 'i')}
        });

        continue;
      }

      if (field == 'status') {
        if (keywords.includes('active')) {
            rs['enabled'] = true;
            value = value.replaceAll('active', '');
        }

        if (keywords.includes('deactive')) {
            rs['enabled'] = false;
            value = value.replaceAll('deactive', '');
        }
        continue;
      }

      if (field == 'roleStatus') {
        
        // isShowAutoTv
        if (keywords.includes('autotv_active')) {
            rs['isShowAutoTv'] = true;
            value = value.replaceAll('autotv_active', '');
        }

        if (keywords.includes('autotv_deactive')) {
            rs['isShowAutoTv'] = false;
            value = value.replaceAll('autotv_deactive', '');
        }

        // Client
        if (keywords.includes('client_active')) {
            rs['isClientEditer'] = true;
            value = value.replaceAll('client_active', '');
        }

        if (keywords.includes('client_deactive')) {
            rs['isClientEditer'] = false;
            value = value.replaceAll('client_deactive', '');
        }
        
        // Group
        if (keywords.includes('group_active')) {
            rs['isClientGroupEditer'] = true;
            value = value.replaceAll('group_active', '');
        }

        if (keywords.includes('group_deactive')) {
            rs['isClientGroupEditer'] = false;
            value = value.replaceAll('group_deactive', '');
        }
        
        // Video
        if (keywords.includes('video_active')) {
            rs['isVideoEditer'] = true;
            value = value.replaceAll('video_active', '');
        }

        if (keywords.includes('video_deactive')) {
            rs['isVideoEditer'] = false;
            value = value.replaceAll('video_deactive', '');
        }

        // isShowFhubTv
        if (keywords.includes('fhubtv_active')) {
            rs['isShowFhubTv'] = true;
            value = value.replaceAll('fhubtv_active', '');
        }

        if (keywords.includes('fhubtv_deactive')) {
            rs['isShowFhubTv'] = false;
            value = value.replaceAll('fhubtv_deactive', '');
        }

        // FhubTv
        if (keywords.includes('fhubtv_editer_active')) {
            rs['isFhubTvEditer'] = true;
            value = value.replaceAll('fhubtv_editer_active', '');
        }

        if (keywords.includes('fhubtv_editer_deactive')) {
            rs['isFhubTvEditer'] = false;
            value = value.replaceAll('fhubtv_editer_deactive', '');
        }
        
        continue;
      }
      
      if (field == 'displayOrientation') {
        if (keywords.includes('Horizontal')) {
            rs['isHorizontal'] = true;
            value = value.replaceAll('Horizontal', '');
        }

        if (keywords.includes('Vertical')) {
            rs['isHorizontal'] = false;
            value = value.replaceAll('Vertical', '');
        }
        continue;
      }
      
      if (field == 'AutoAgentStatus') {
        if (keywords.includes('LockAgentApp')) {
            rs['isLock'] = true;
            value = value.replaceAll('LockAgentApp', '');
        }

        if (keywords.includes('unLockAgentApp')) {
            rs['isLock'] = false;
            value = value.replaceAll('unLockAgentApp', '');
        }
        continue;
      }
      
      if (field == 'AutoShutdownStatus') {
        if (keywords.includes('AutoShutdown')) {
            rs['isAutoShutdown'] = true;
            value = value.replaceAll('AutoShutdown', '');
        }

        if (keywords.includes('unAutoShutdown')) {
            rs['isAutoShutdown'] = false;
            value = value.replaceAll('unAutoShutdown', '');
        }
        continue;
      }

      if (typeof rs.$or == 'undefined')
        rs.$or = [];

      rs.$or.push({ [field]: { $regex: new RegExp(value, 'i') } });
    }

    return rs;
  },

  getSorts: function(sortBy, sortValue){
    const typeDates = ['created', 'updated'];
    
      if (typeDates.includes(sortBy))
        return [{ $sort: { [sortBy]: sortValue} }];

    return [{ $sort: { [sortBy]: sortValue , created: -1} }]; 
  },

  parseVolume: function (value) {
    if (typeof value !== 'number') {
      value = parseInt(value);
      if(isNaN(value)){
        return 10;
      }
    }

    if (value > 100) {
      value = 100;
    } else if (value < 0) {
      value = 0;
    }

    return value;
  },

  parseScale: function (value) {
    if (typeof value !== 'number') {
      value = parseFloat(value);
      if(isNaN(value)){
        return 100;
      }
    }

    if (value > 200) {
      value = 200;
    } else if (value < 50) {
      value = 50;
    }

    return value;
  },

  parsePriority: function (value) {
    if (typeof value !== 'number') {
      value = parseInt(value);
      if(isNaN(value)){
        return 100;
      }
    }

    return value;
  },

  parseObjectId(id){
      const { ObjectId  } = require('mongodb');
      return new ObjectId(id);
  },

  validateVideoUrl(url) {
    if (!url)
      return false;

    if (!url.endsWith('.mp4'))
      return false;

    let allowPrefixUrls = ['https://fhub-media.hn.ss.bfcplatform.vn', 'https://35115.oss.swiftserve.com']
    // if (process.env.ALLOW_VIDEO_URLS)
    //   allowPrefixUrls = process.env.ALLOW_VIDEO_URLS.split(',');

    return allowPrefixUrls.some(prefix => url.startsWith(prefix));
  },

  parseSortBy(sortBy = 'sortBy'){
    switch(sortBy){
      case 'createdBy':
        return 'createdBy.name';
      case 'updatedBy':
        return 'updatedBy.name';
      case 'isOnline':
        return 'online';
      case 'center':
        return 'centerInfo.name';
    }

    return sortBy;
  }
  
};

// exports.Video = {

//   getVideosByClientCode: async (clientCode) => {

//     const Video = mongoose.model('Video');

    

//     return videos;
//   }
// }