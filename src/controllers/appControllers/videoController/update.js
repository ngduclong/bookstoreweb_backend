const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const CenterModel = mongoose.model('Center');
const ClientModel = mongoose.model('Client');
const ClientGroupModel = mongoose.model('ClientGroup');

const { Texts, Dates, Reponses } = require('@/helpers');
const { Models } = require('@/models/utils/models');

const update = async (Model, req, res) => {
  let { id, name, url, description, center, isConvert, enabled } = req.body;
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
  if (await Models.isVideoExist(Model, id, null, url, itemCenter.code))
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

  // get item
  const item = await Models.getItemById(Model, id);
  if (!item)
    return res.status(403).json(Reponses.error('Item not exist'));
  
  const updated = new Date();
  const keyword = Texts.join([name, url, description]);
  const body = {
    'name': name,
    'url': url,
    'description': description,
    'expiredDate': video.expiredDate,
    'priority': video.priority,
    'scale': video.scale,
    'clients': clientIds,
    'clientGroups': clientGroupIds,
    'center': center,
    'isConvert': isConvert,
    'enabled': enabled,
    'updated': updated,
    'updatedBy': req.user.id,
    'keywordShort': keyword,
    'keyword': Texts.join([Dates.format(item.created, true), Dates.format(updated, true), Dates.format(video.expiredDate, false), keyword]),
  };

  const result = await Model.findOneAndUpdate({ _id: id, removed: false }, body, {
    new: true, // return the new result instead of the old one
    runValidators: true,
  })
  .populate([
    {
      path: 'createdBy updatedBy', 
      select: 'name enabled removed', 
    },
    {
      path: 'center clients clientGroups', 
      select: 'name code enabled removed', 
    }
  ]).exec();

  if (result)
    return res.status(200).json(Reponses.success(migrate(result)));

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;