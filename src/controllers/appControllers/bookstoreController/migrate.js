const { Models } = require('@/models/utils/models');

exports.migrate = (result, isFlowEnabledChild = false) => {
  return Models.parseBookstore(result, isFlowEnabledChild);
};