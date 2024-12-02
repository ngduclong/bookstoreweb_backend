const { Models } = require('@/models/utils/models');

exports.migrate = (result, isFlowEnabledChild = false) => {
  return Models.parseClientGroup(result, isFlowEnabledChild);
};
