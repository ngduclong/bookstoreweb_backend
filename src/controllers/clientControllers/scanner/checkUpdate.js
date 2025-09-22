const mongoose = require('mongoose');
const SettingModel = mongoose.model('Setting');

const { Models } = require('@/models/utils/models');
const { Reponses } = require('@/helpers');

const checkUpdate = async (req, res) => {

  let bookstoreApp = {};
  
    const bookstoreAppVersion = Models.parseSetting(await Models.getItem(SettingModel, {
          settingKey: 'BookstoreApp_Version',
          enabled: true,
        }));
    
      if (bookstoreAppVersion?.settingValue) {
        const bookstoreAppFile = Models.parseSetting(await Models.getItem(SettingModel, {
                settingKey: 'BookstoreApp_File',
                enabled: true,
              }));
  
        if (bookstoreAppFile?.settingValue){
          bookstoreApp = {
              version: bookstoreAppVersion.settingValue,
              url: bookstoreAppFile.settingValue,
          }
        }
      }
  
  return res.status(200).json(Reponses.success(bookstoreApp));
};

module.exports = checkUpdate;
