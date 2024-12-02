const { migrate } = require('./migrate');

const mongoose = require('mongoose');
const ClientModel = mongoose.model('Client');
const CenterModel = mongoose.model('Center');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, code, center, enabled } = req.body;
  name = Texts.parser(name);
  code = Texts.parseCode(code);
  center = Texts.parser(center);
  enabled = enabled ? true : false;
  const clientGroup = Models.parseClientGroup(req.body);
  
  if (typeof center != 'string')
    center = center?.id;

    // check center
    const itemCenter = Models.parseCenter(await CenterModel.findOne({_id: center, removed: false}));
    if (!itemCenter) {
      return res.status(403).json(Reponses.error('Center not exist'));
    }
    
    // check item
    if (await Models.isClientGroupExist(Model, null, null, code, itemCenter.id))
      return res.status(403).json(Reponses.error('Item code already exist'));

    // check clientGroups
    let clientIds = [];
    if (clientGroup.clients){
      clientIds = clientGroup.clients.map(x => x.id);
      const rsClientMsg = await Models.isExistIds(ClientModel, clientIds);
      if (rsClientMsg)
        return res.status(403).json(Reponses.error(rsClientMsg));
    }

  const created = new Date();
  const keyword = Texts.join([name, code]);
  const body = {
    'name': name,
    'code': code,
    'clients': clientIds,
    'center': center,
    'enabled': enabled,
    'created': created,
    'updated': created,
    'createdBy': req.user.id,
    'updatedBy': req.user.id,
    'keywordShort': keyword,
    'keyword': Texts.join([Dates.format(created, true), keyword]),
  };

  const result = await new Model({
    ...body,
  }).save();

  if (result){
    const item = await Models.getItemById(Model, result._id, [
      {
        path: 'createdBy updatedBy', 
        select: 'name enabled removed', 
      },
      {
        path: 'center clients', 
        select: 'name code keyword enabled removed'
      }
    ]);
    return res.status(200).json(Reponses.success(migrate(item)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
