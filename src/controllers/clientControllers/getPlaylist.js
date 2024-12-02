const mongoose = require('mongoose');
const ClientModel = mongoose.model('Client');
const ClientGroupModel = mongoose.model('ClientGroup');
const BookstoreModel = mongoose.model('Bookstore');
const CenterModel = mongoose.model('Center');

const { Models } = require('@/models/utils/models');
const { Texts, Reponses } = require('@/helpers');

const getPlaylist = async (req, res) => {
  let { centerCode, clientCode, clientGroupCode, isShowDesc } = req.body;
  const bookstoreCode = Texts.parser(req.params.bookstoreCode);
  centerCode = Texts.parseCode(centerCode);
  clientCode = Texts.parseCode(clientCode);
  clientGroupCode = Texts.parseCode(clientGroupCode);
  isShowDesc = isShowDesc ? true : false;

  let centerId = null;
  let bookstoreId = null;
  let clientId = null; 
  let clientGroupId = null; 
  let volume = 2;

  if (bookstoreCode){
    const populate = {
      path: 'center',
      select: 'name code enabled removed',
    };
    const item = Models.parseBookstore(await Models.getItemByCode(BookstoreModel, bookstoreCode, populate));
    if (item?.enabled){
      centerId = item.center.id;
      bookstoreId = item.id;
    }
  }

  // get Client Id
  if (clientCode) {
    if (!bookstoreId)
      return res.status(200).json(Reponses.warning('Không tìm thấy mã nhà sách'));

    const item = Models.parseClient(await Models.getItem(ClientModel, {
      bookstore: bookstoreId,
      code: clientCode,
      removed: false,
      enabled: true,
    }));

    if (item){
      volume = item.volume;
      clientId = item.id;
    }
  }

  if (clientCode && !clientId)
    return res.status(200).json(Reponses.warning('Không tìm thấy thiết bị'));

  // ----------------------------------- CLIENT RESULT --------------------------------
  if (clientId) {
    const result = await Models.getPlayListByClientId(clientId, volume, isShowDesc);
    return res.status(200).json(Reponses.success(result));
  }
  // -----------------------------------------------------------------------------------

  if (centerCode && !centerId){
    const item = Models.parseCenter(await Models.getItemByCode(CenterModel, centerCode));
    if (item?.enabled){
      centerId = item.id;
    }

    if (!centerId)
      return res.status(200).json(Reponses.warning('Không tìm thấy mã trung tâm'));
  }

  // get Client Group Id
  if (clientGroupCode) {
    if (!centerId)
      return res.status(200).json(Reponses.warning('Không tìm thấy mã nhà sách'));

    const item = Models.parseClientGroup(await Models.getItem(ClientGroupModel, {
      center: centerId,
      code: clientGroupCode,
      removed: false,
      enabled: true,
    }));

    if (item){
      clientGroupId = item.id;
    }
  }

  if (clientGroupCode && !clientGroupId)
    return res.status(200).json(Reponses.warning('Không tìm thấy nhóm thiết bị'));

  // ----------------------------------- CLIENT GROUP RESULT --------------------------------
  if (clientGroupId) {
    const result = await Models.getPlayListByGroup(clientGroupId, volume, isShowDesc);
    return res.status(200).json(Reponses.success(result));
  }
  // -----------------------------------------------------------------------------------

  return res.status(200).json(Reponses.warning('Không tìm thấy thiết bị và nhóm thiết bị'));
  // -----------------------------------------------------------------------------------
};

module.exports = getPlaylist;
