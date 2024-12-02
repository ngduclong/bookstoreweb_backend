const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const CenterModel = mongoose.model('Center');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, code, center, enabled } = req.body;
  name = Texts.parser(name);
  code = Texts.parseBSCode(code);
  center = Texts.parser(center);
  enabled = enabled ? true : false;
  
  if (typeof center != 'string')
    center = center?.id;

    // check item
    if (await Models.isItemExist(Model, null, null, code))
      return res.status(403).json(Reponses.error('Item code already exist'));

    // check center
    const itemCenter = await CenterModel.findOne({_id: center, removed: false});
    if (!itemCenter) {
      return res.status(403).json(Reponses.error('Center not exist'));
    }

  const created = new Date();
  const keyword = Texts.join([name, code]);
  const body = {
    'name': name,
    'code': code,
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
        select: 'name enabled removed'
      },
      {
        path: 'center', 
        select: 'name code keyword enabled removed'
      }
    ]);
    return res.status(200).json(Reponses.success(migrate(item)));
  }
    
  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
