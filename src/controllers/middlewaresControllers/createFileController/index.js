const uploadFile = require('./uploadFile');

const createFileController = () => {

  let fileController = {
      uploadFile: (req, res) => uploadFile(userModel, req, res)
  };

  return fileController;
};

module.exports = createFileController;
