const { migrate } = require('./migrate');

const { Texts, Reponses } = require('@/helpers');

const listAll = async (Model, req, res) => {
  const code = req.params.code == 'all' ? '' : Texts.parseCode(req.params.code);
  const sort = parseInt(req.body.sort) || 'desc';

  let fields = {};
  if (code){
    fields['code'] = code;
  }

  //  Query the database for a list of all results
  const result = await Model.find({
    ...fields,
    removed: false,
  })
    .sort({ code: sort })
    .populate()
    .exec();

  return res.status(200).json(Reponses.success(result.map((x) => migrate(x))));
};

module.exports = listAll;
