const mongoose = require('mongoose');
const Model = mongoose.model('FhubTv');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const liveAgent = async (req, res) => {
  let { serial, info} = (req.body);
  info = Texts.parser(info);

  let client = Models.parseFhubTv(await Models.getItem(Model, { serial: serial, removed: false }));
  
  if (client){
    const keyword = Texts.join([client.name, client.serial, client.description , info]);
    const body = {
      'info' : info,
      'online': new Date(),
      'keywordShort': keyword,
      'keyword': Texts.join([Dates.format(client.created, true), Dates.format(client.updated, true), keyword]),
    };
    
    if (client.action && !client.isOnline) client.action = '';
    if (client.action) body['action'] = '';

    await Model.findOneAndUpdate({ _id: client.id }, body, {
      new: true,
      runValidators: true,
    }).exec();

    return res.status(200).json(Reponses.success({
      'isHorizontal' : client.isHorizontal ?? false,
      'action': client.action ?? '',
      'enabled' : client.isLock
    }));
  }

  return res.status(404).json(Reponses.error('Không tìm thấy thiết bị'));
};

module.exports = liveAgent;
