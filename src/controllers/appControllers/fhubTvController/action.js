const { migrate } = require('./migrate');
const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');

const action = async (Model, req, res) => {
  let { ids, action } = req.body;
  action = Texts.parser(action);
    
    ids = ids ? ids.split(',') : [];

    const { id } = req.params;
    if (id){
      ids.add(id);
    }

    if(ids.length == 0)
      return res.status(403).json(Reponses.error('Ids can\'t empty'));
      
    // get items
    let items = await Models.getItems(Model, {_id: { '$in' : ids }});
    if(items.length != ids.length)
      return res.status(403).json(Reponses.error('Items isn\'t exist'));

    items = items.map((x) => migrate(x));
    let ids_online = items.filter(x => x.isOnline).map(y => y.id);

    if (ids_online.length != ids.length)
      if(ids.length == 1)
        return res.status(403).json(Reponses.error('Device not online'));
      else
        return res.status(403).json(Reponses.error('Have devices not online, please choose again!'));

  // set Action
  const result = await Model.updateMany(
    { _id: { $in: ids }, removed: false },
    {
      $set: {
        action: action,
      },
    }
  ).exec();

  if (result) {
    Models.addLog(ids, Model.modelName, 'send_command_to_AutoAgent', action, new Date(), req.user.id);
    return res.status(200).json(Reponses.success(null));
  }

  
  return res.status(403).json(Reponses.error('Failed'));
};

module.exports = action;
