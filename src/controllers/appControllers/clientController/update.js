const { migrate } = require('./migrate');
const mongoose = require('mongoose');
const BookstoreModel = mongoose.model('Bookstore');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const update = async (Model, req, res) => {
  let { id, name, code, serial, volume, enviroment, bookstore, enabled } = req.body;
  name = Texts.parser(name);
  code = Texts.parseCode(code);
  serial = Texts.parser(serial);
  volume = Models.parseVolume(volume);
  enviroment = Texts.parser(enviroment);
  bookstore = Texts.parser(bookstore);
  enabled = enabled ? true : false;
    
    // check bookstore
    const itemBookstore = await BookstoreModel.findOne({_id: bookstore, removed: false}).populate({path: 'center', select: 'code'});
    if (!itemBookstore)
      return res.status(403).json(Reponses.error('Bookstore not exist'));
    
    // check item
    if (await Models.isClientExist(Model, id, null, code, itemBookstore.center.code))
      return res.status(403).json(Reponses.error('Item code already exist'));
    
    // check serial
    if (await Models.isClientExist(Model, id, null, null, null, null, serial))
      return res.status(403).json(Reponses.error('Item serial already exist'));

    // get item
    const item = await Models.getItemById(Model, id);
    if (!item)
      return res.status(403).json(Reponses.error('Item not exist'));
  
  const updated = new Date();
  const keyword = Texts.join([name, code, serial, item.info]);
  const body = {
    'name': name,
    'code': code,
    'serial': serial,
    'volume': volume,
    'enviroment': enviroment,
    'bookstore': bookstore,
    'enabled': enabled,
    'updated': updated,
    'updatedBy': req.user.id,
    'keywordShort': keyword,
    'keyword': Texts.join([Dates.format(item.created, true), Dates.format(updated, true), `${volume} %`, `${enviroment}`, keyword]),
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
      path: 'bookstore', 
      select: 'name code keyword enabled removed', 
      populate: {
        path: 'center', 
        select: 'name code keyword enabled removed', 
      }
    }
  ]).exec();

  if (result)
    return res.status(200).json(Reponses.success(migrate(result)));

  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = update;
