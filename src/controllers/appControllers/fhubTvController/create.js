const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const Bookstore = mongoose.model('Bookstore');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const create = async (Model, req, res) => {
  let { name, serial, description, isHorizontal, isLock, isAutoShutdown, bookstore, enabled } = req.body;
  name = Texts.parser(name);
  serial = Texts.parser(serial);
  description = Texts.parser(description);
  bookstore = Texts.parser(bookstore);
  isHorizontal = isHorizontal ? true : false;
  isLock = isLock ? true : false;
  isAutoShutdown = isAutoShutdown ? true : false;
  enabled = enabled ? true : false;
  
    // check bookstore
    const itemBookstore = await Bookstore.findOne({_id: bookstore, removed: false}).populate({path: 'center', select: 'code'});
    if (!itemBookstore)
      return res.status(403).json(Reponses.error('Bookstore not exist'));

    // check serial
    if (await Models.isClientExist(Model, null, null, null, null, null, serial))
      return res.status(403).json(Reponses.error('Item serial already exist'));

  const created = new Date();
  const keyword = Texts.join([name, serial, description]);
  const body = {
    'name': name,
    'serial': serial,
    'description': description,
    'isHorizontal': isHorizontal,
    'isLock': isLock,
    'isAutoShutdown': isAutoShutdown,
    'bookstore': bookstore,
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
    const item = migrate(await Models.getItemById(Model, result._id, [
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
    ]));
    
    return res.status(200).json(Reponses.success(item));
  }

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = create;
