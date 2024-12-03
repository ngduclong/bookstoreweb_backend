const mongoose = require('mongoose');
const Model = mongoose.model('Client');
const BookstoreModel = mongoose.model('Bookstore');

const { Models } = require('@/models/utils/models');
const { Texts, Dates, Reponses } = require('@/helpers');

const updateStatus = async (req, res) => {
  const clientCode = Texts.parseCode(req.params.clientCode);

  let { bookstoreCode, serial, info} = (req.body);
  bookstoreCode = Texts.parser(bookstoreCode);
  info = Texts.parser(info);

  let client = null;
  let newClient = null;

    // check bookstore
    let itemBookstore = Models.parseBookstore(await BookstoreModel.findOne({code: bookstoreCode, enabled: true, removed: false}).populate({path: 'center', select: 'code enabled removed'}));

    // get client
    if (itemBookstore?.id){
      client = Models.parseClient(await Models.getItem(Model, { bookstore: itemBookstore.id, code: clientCode, removed: false }));
      
      // kiểm tra thiết bị trong nhà sách có bị tắt hay không?
      // if (client && !itemBookstore.enabled)
      //   return res.status(403).json(Reponses.error('Nhà sách không được kích hoạt'));

      if (!client){
        const clientsChanged = await Models.getClientInCenter(clientCode, itemBookstore.center.code);
        if (clientsChanged?.length){
          newClient = Models.parseClient(clientsChanged[0]);
          // if (!newClient.bookstore?.enabled)
          //   return res.status(403).json(Reponses.error('Bookstore disbled'));
        }
      }

    }

    // Lấy thiết bị từ serial
    if (!client && !newClient && serial){
      newClient = Models.parseClient(await Models.getItem(Model, {serial: serial, removed: false}, { 
        path: 'bookstore', 
        select: 'name code keyword enabled removed', 
        populate: {
          path: 'center', 
          select: 'name code keyword enabled removed', 
        }
      }));

      // if (newClient){
      //   if (!newClient.bookstore?.enabled)
      //     return res.status(403).json(Reponses.error('Nhà sách không được kích hoạt'));
      // }
    }
  
  if (client){
    const keyword = Texts.join([client.name, client.code, client.serial, info]);
    const body = {
      'info' : info,
      'online': new Date(),
      'keywordShort': keyword,
      'keyword': Texts.join([Dates.format(client.created, true), Dates.format(client.updated, true), `${client.volume} %`, `${client.enviroment}`, keyword]),
    };

    await Model.findOneAndUpdate({ _id: client.id }, body, {
      new: true, // return the new result instead of the old one
      runValidators: true,
    }).exec();
  }

  client = client ?? newClient;
  if (client){
    const playList = await Models.getPlayList(bookstoreCode, clientCode);
    let enviroment = {};
    
    if (client.enviroment){
      const exludeKeys = ['HOST_NAME', 'SSL', 'PORT', 'BOOKSTORE_CODE','CLIENT_CODE'];

      enviroment = Texts.parseJson(`${client.enviroment}`) || {};

      exludeKeys.forEach(x => {
        if(enviroment[x])
          delete enviroment[x];
      });
    }

    if (newClient){
      enviroment.CLIENT_CODE = newClient.code;
      enviroment.BOOKSTORE_CODE = newClient.bookstore.code;
    }

    let resultJson = {
      'enviroment': JSON.stringify(enviroment),
      'playList': playList
    };
    
    return res.status(200).json(Reponses.success(resultJson));
  }

  return res.status(404).json(Reponses.error('Không tìm thấy thiết bị'));
};

module.exports = updateStatus;
