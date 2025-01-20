const mongoose = require('mongoose');
const SettingModel = mongoose.model('Setting');

const { Models } = require('@/models/utils/models');
const { Reponses } = require('@/helpers');
const checkUpdateAgent = async (req, res) => {

  let autoAgent = {};
  let fhubTv = {};

  const autoAgentVersion = Models.parseSetting(await Models.getItem(SettingModel, {
        settingKey: 'AutoAgent_Version',
        enabled: true,
      }));
  
    if (autoAgentVersion?.settingValue) {
      const autoAgentFile = Models.parseSetting(await Models.getItem(SettingModel, {
              settingKey: 'AutoAgent_File',
              enabled: true,
            }));

      if (autoAgentFile?.settingValue){
        autoAgent = {
          AutoAgent: {
            version: autoAgentVersion.settingValue,
            url: autoAgentFile.settingValue,
          }
        }
      }
    }
  
  const fhubTvVersion = Models.parseSetting(await Models.getItem(SettingModel, {
        settingKey: 'FhubTv_Version',
        enabled: true,
      }));
  
    if (fhubTvVersion?.settingValue) {
      const fhubTvFile = Models.parseSetting(await Models.getItem(SettingModel, {
              settingKey: 'FhubTv_File',
              enabled: true,
            }));

      if (fhubTvFile?.settingValue){
        fhubTv = {
          FhubTv: {
            version: fhubTvVersion.settingValue,
            url: fhubTvFile.settingValue,
          }
        }
      }
    }

  
  return res.status(200).json(Reponses.success({
    ...autoAgent,
    ...fhubTv
  }));
};

module.exports = checkUpdateAgent;
