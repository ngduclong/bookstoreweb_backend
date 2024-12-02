const mongoose = require('mongoose');
const BookstoreModel = mongoose.model('Bookstore');
const ClientGroupModel = mongoose.model('ClientGroup');

const { Models } = require('@/models/utils/models');
const { Reponses } = require('@/helpers');

const remove = async (Model, req, res) => {

    let ids = req.query.ids ? req.query.ids.split(',') : [];

    const { id } = req.params;
    if (id){
      ids.add(id);
    }

    if(ids.length == 0)
      return res.status(403).json(Reponses.error('Ids can\'t empty'));
      
    // get items
    const items = await Models.getItems(Model, {_id: { '$in' : ids }});
    if(items.length != ids.length)
      return res.status(403).json(Reponses.error('Items isn\'t exist'));
    
    // check bookstore
    const bsItems = await Models.getItems(BookstoreModel, {center: { '$in' : ids }});
    if(bsItems.length > 0)
      return res.status(403).json(Reponses.error('Item another using'));

  // delete
  const result = await Model.updateMany(
    { _id: { $in: ids }, removed: false },
    {
      $set: {
        removed: true,
      },
    }
  ).exec();

  if (result) {
    // remove clientGroup DEFAULT
    const clientGroupItem = await Models.getItems(ClientGroupModel, {center: { '$in' : ids }, code: 'DEFAULT'});
    if(clientGroupItem.length > 0){
      await ClientGroupModel.updateMany(
        { _id: { $in: clientGroupItem.map(x => x.id) }, removed: false },
        {
          $set: {
            removed: true,
          },
        }
      ).exec();
    }

    return res.status(200).json(Reponses.success(null));
  } else {
    return res.status(403).json(Reponses.error('Can\'t delete'));
  }
};

module.exports = remove;
