const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const Bookstore = mongoose.model('Bookstore');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, code, serial, volume, enviroment, bookstore, enabled } = req.body;
  name = Texts.parser(name);
  code = Texts.parseCode(code);
  serial = Texts.parser(serial);
  volume = Models.parseVolume(volume);
  enviroment = Texts.parser(enviroment);
  bookstore = Texts.parser(bookstore);
  enabled = enabled ? true : false;
  
    // check bookstore
    const itemBookstore = await Bookstore.findOne({_id: bookstore, removed: false}).populate({path: 'center', select: 'code'});
    if (!itemBookstore)
      return res.status(403).json(Reponses.error('Bookstore not exist'));
    
    // check item
    if (await Models.isClientExist(Model, null, null, code, itemBookstore.center.code))
      return res.status(403).json(Reponses.error('Item code already exist'));

    // check serial
    if (await Models.isClientExist(Model, null, null, null, null, null, serial))
      return res.status(403).json(Reponses.error('Item serial already exist'));

  const created = new Date();
  const keyword = Texts.join([name, code, serial]);
  const body = {
    'name': name,
    'code': code,
    'serial': serial,
    'bookstore': bookstore,
    'volume': volume,
    'enviroment': enviroment,
    'enabled': enabled,
    'created': created,
    'updated': created,
    'createdBy': req.user.id,
    'updatedBy': req.user.id,
    'keywordShort': keyword,
    'keyword': Texts.join([Dates.format(created, true), `${volume} %`, `${enviroment}`, keyword]),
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
        path: 'bookstore', 
        select: 'name code keyword enabled removed', 
        populate: {
          path: 'center', 
          select: 'name code keyword enabled removed', 
        }
      }
    ]);
    return res.status(200).json(Reponses.success(migrate(item)));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
