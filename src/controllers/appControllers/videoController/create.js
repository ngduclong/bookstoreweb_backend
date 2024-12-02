const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const CenterModel = mongoose.model('Center');
const ClientModel = mongoose.model('Client');
const ClientGroupModel = mongoose.model('ClientGroup');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, url, description, center, isConvert, enabled } = req.body;
  name = Texts.parser(name);
  url = Texts.parser(url);
  description = Texts.parser(description);
  center = Texts.parser(center);
  isConvert = isConvert ? true : false;
  enabled = enabled ? true : false;

  const video = Models.parseVideo(req.body);

  if (!Models.validateVideoUrl(url))
    return res.status(403).json(Reponses.error('Url video invalid'));
  
  if (typeof center != 'string')
    center = center?.id;
  
  // check center
  const itemCenter = await CenterModel.findOne({_id: center, removed: false});
  if (!itemCenter) {
    return res.status(403).json(Reponses.error('Center not exist'));
  }
  
  // check item
  if (await Models.isVideoExist(Model, null, null, url, itemCenter.code))
    return res.status(403).json(Reponses.error('Item url already exist'));

  // check clients
  let clientIds = [];
  if (video.clients){
    clientIds = video.clients.map(x => x.id);
    const rsClientMsg = await Models.isExistIds(ClientModel, clientIds);
    if (rsClientMsg)
      return res.status(403).json(Reponses.error(rsClientMsg));
  }

  // check clientGroups
  let clientGroupIds = [];
  if (video.clientGroups){
    clientGroupIds = video.clientGroups.map(x => x.id);
    const rsClientGroupMsg = await Models.isExistIds(ClientGroupModel, clientGroupIds);
    if (rsClientGroupMsg)
      return res.status(403).json(Reponses.error(rsClientGroupMsg));
  }

  const created = new Date();
  const keyword = Texts.join([name, url, description]);
  const body = {
    'name': name,
    'url': url,
    'description': description,
    'priority': video.priority,
    'expiredDate': video.expiredDate,
    'scale': video.scale,
    'clients': clientIds,
    'clientGroups': clientGroupIds,
    'center': center,
    'isConvert': isConvert,
    'enabled': enabled,
    'created': created,
    'updated': created,
    'createdBy': req.user.id,
    'updatedBy': req.user.id,
    'keywordShort': keyword,
    'keyword': Texts.join([Dates.format(created, true), Dates.format(video.expiredDate, false), keyword]),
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
        path: 'center clients clientGroups', 
        select: 'name code keyword enabled removed'
      }
    ]);
    return res.status(200).json(Reponses.success(migrate(item)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
