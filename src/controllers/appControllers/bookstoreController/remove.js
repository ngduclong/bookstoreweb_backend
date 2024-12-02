const mongoose = require('mongoose');
const ClientModel = mongoose.model('Client');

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
    
    // check client
    const clientItems = await Models.getItems(ClientModel, {bookstore: { '$in' : ids }});
    if(clientItems.length > 0)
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
    return res.status(200).json(Reponses.success(null));
  } else {
    return res.status(403).json(Reponses.error('Can\'t delete'));
  }
};

module.exports = remove;
