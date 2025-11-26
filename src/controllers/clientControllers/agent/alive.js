const mongoose = require('mongoose');
const Model = mongoose.model('FhubTv');
const SettingModel = mongoose.model('Setting');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const alive = async (req, res) => {
  let { serial, uptime, videoFiles, info} = (req.body);
  info = Texts.parser(info);
  uptime = Texts.parser(uptime);
  videoFiles = Texts.parseVideoFiles(videoFiles);
  
  let client = Models.parseFhubTv(await Models.getItem(Model, { serial: serial, removed: false }));
  
  if (client){
    const keyword = Texts.join([client.name, client.serial, client.description , info]);
    const body = {
      'info' : info,
      'uptimeMins': uptime === '' ? 0 : parseInt(uptime),
      'uptime': Dates.formatUptime(uptime),
      'videoFiles': videoFiles.length > 1 ? videoFiles.join('\n') : videoFiles[0] || '',
      'videoSize': videoFiles.length ? parseInt(videoFiles.length) : undefined,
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

    const aliveTimeRange = Models.parseSetting(await Models.getItem(SettingModel, {
          settingKey: 'TVBox_AliveTimeRange',
          enabled: true,
    }));
    
    return res.status(200).json(Reponses.success({
      'isHorizontal' : client.isHorizontal ?? false,
      'action': client.action ?? '',
      'aliveTimeRange': aliveTimeRange ? aliveTimeRange.settingValue : '',
      'enabled' : client.isLock
    }));
  }

  return res.status(404).json(Reponses.error('Không tìm thấy thiết bị'));
};

module.exports = alive;
