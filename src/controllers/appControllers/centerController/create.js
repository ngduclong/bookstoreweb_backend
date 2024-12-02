const { migrate } = require('./migrate');

const mongoose = require('mongoose');
const ClientGroupModel = mongoose.model('ClientGroup');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, code, enabled } = req.body;
  name = Texts.parser(name);
  code = Texts.parseCode(code);
  enabled = enabled ? true : false;

    // check item
    if (await Models.isItemExist(Model, null, null, code))
      return res.status(403).json(Reponses.error('Item code already exist'));

  const created = new Date();
  const keyword = Texts.join([name, code]);
  const body = {
    'name': name,
    'code': code,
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

  if (result) {
    const item = await Models.getItemById(Model, result._id, {
      path: 'createdBy updatedBy', 
      select: 'name enabled removed', 
    });
    
    // create clientGroup
    const keywordClientGroup = Texts.join([code, 'DEFAULT']);
    await new ClientGroupModel({
      'name': code,
      'code': 'DEFAULT',
      'center': item._id,
      'created': created,
      'keywordShort': keywordClientGroup,
      'keyword': Texts.join([Dates.format(created, true), keywordClientGroup]),
    }).save();

    return res.status(200).json(Reponses.success(migrate(item)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
