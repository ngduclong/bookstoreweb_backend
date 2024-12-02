const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const ClientGroupModel = mongoose.model('ClientGroup');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const update = async (Model, req, res) => {
  let { id, name, code, enabled } = req.body;
  name = Texts.parser(name);
  code = Texts.parseCode(code);
  enabled = enabled ? true : false;

    // check item
    if (await Models.isItemExist(Model, id, null, code, null))
      return res.status(403).json(Reponses.error('Item code already exist'));
    
    // get item
    const item = await Models.getItemById(Model, id);
    if (!item)
      return res.status(403).json(Reponses.error('Item not exist'));

  const updated = new Date();
  const keyword = Texts.join([name, code]);
  const body = {
    'name': name,
    'code': code,
    'enabled': enabled,
    'updated': updated,
    'updatedBy': req.user.id,
    'keywordShort': keyword,
    'keyword': Texts.join([Dates.format(item.created, true), Dates.format(updated, true), keyword]),
  };

  const result = await Model.findOneAndUpdate({ _id: id, removed: false }, body, {
    new: true, // return the new result instead of the old one
    runValidators: true,
  })
  .populate({
    path: 'createdBy updatedBy',
    select: 'name enabled removed'
  }).exec();

  if (result) {
    // update clientGroup
    const keywordClientGroup = Texts.join([code, 'DEFAULT']);
    await ClientGroupModel.findOneAndUpdate({ center: id, code: 'DEFAULT', removed: false }, {
      'name': code,
      'updated': updated,
      'keywordShort': keywordClientGroup,
      'keyword': Texts.join([Dates.format(updated, true), keywordClientGroup]),
    }).exec();

    return res.status(200).json(Reponses.success(migrate(result)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
