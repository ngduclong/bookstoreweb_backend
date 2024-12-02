const { Models } = require('@/models/utils/models');

exports.migrate = (result, isFlowEnabledChild = false) => {
  return Models.parseUser(result, isFlowEnabledChild);
};