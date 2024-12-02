// const { readBySettingKey, updateBySettingKey } = require('@/middlewares/settings');
// const fs = require('fs');
// const path = require('path');
// const os = require('os');
// const tempDir = os.tmpdir();

// const { Updates, Files, Reponses } = require('@/helpers');
const { Reponses } = require('@/helpers');
const checkUpdate = async (req, res) => {

  const version = '1.0.0';
  
  return res.status(200).json(Reponses.success({
    version: version,
    url: `/api/public/download/bookstoreapp/bookstoreapp-v${version}.zip`,
  }));

  // try {
  //   let { isReClone } = req.body;
  //   isReClone = isReClone ? true : false;

  //   const updateStatus = await readBySettingKey({settingKey: 'updateStatus'});
  //   if (updateStatus?.settingValue == 'Processing' && !isReClone){
  //     return res.status(404).json(Reponses.error('No updates available'));
  //   }

  //   await updateBySettingKey({settingKey: 'updateStatus', settingValue: `Processing`});

  //   const localRepoPath = path.join(tempDir, 'BookstoreApp_Repo');
  //   const appSrcPath = path.resolve(__dirname, '../..');
  //   const outputPath = path.join(appSrcPath, `public/download/bookstoreapp/`);

  //   const versionLatest = await Updates.getLatestGitTag(process.env.BOOKSTORE_APP_REPO, localRepoPath, isReClone);

  //   const fileName = `v${versionLatest}.zip`;
    
  //   if (updateStatus?.settingValue == versionLatest) {
  //     await updateBySettingKey({settingKey: 'updateStatus', settingValue: versionLatest});
  //     return res.status(200).json(Reponses.success({
  //       version: versionLatest,
  //       url: `/api/public/download/bookstoreapp/${fileName}`,
  //     }));
  //   }

  //   if (versionLatest) {
  //     if (!fs.existsSync(outputPath))
  //       fs.mkdirSync(outputPath);

  //     const zipPath = await Files.zipDirectory(localRepoPath, path.join(outputPath, fileName));

  //     if (zipPath != path.join(outputPath, fileName)){
  //       await updateBySettingKey({settingKey: 'updateStatus', settingValue: `Failed`});
  //       return res.status(404).json(Reponses.error('Failed'));
  //     }

  //     await updateBySettingKey({settingKey: 'updateStatus', settingValue: versionLatest});
  //     return res.status(200).json(Reponses.success({
  //       version: versionLatest,
  //       url: `/api/public/download/bookstoreapp/${fileName}`,
  //     }));

  //   } else {
  //     await updateBySettingKey({settingKey: 'updateStatus', settingValue: `Failed`});
  //     return res.status(404).json(Reponses.error('No updates available'));
  //   }
  // } catch (err) {}

  // await updateBySettingKey({settingKey: 'updateStatus', settingValue: `Failed`});
  // return res.status(404).json(Reponses.error('Failed'));
};

module.exports = checkUpdate;
