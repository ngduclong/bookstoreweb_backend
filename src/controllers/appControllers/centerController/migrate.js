const { Models } = require('@/models/utils/models');

exports.migrate = (result) => {
  return Models.parseCenter(result);
};
