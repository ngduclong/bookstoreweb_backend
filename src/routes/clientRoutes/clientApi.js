const express = require('express');
const { catchErrors } = require('@/handlers/errorHandlers');
const router = express.Router();

const updateStatus = require('@/controllers/clientControllers/updateStatus');
const getPlaylist = require('@/controllers/clientControllers/getPlaylist');
const checkUpdate = require('@/controllers/clientControllers/checkUpdate');

router.route('/live/:clientCode').post(catchErrors(updateStatus));
router.route('/playlist').post(catchErrors(getPlaylist));
router.route('/playlist/:bookstoreCode').post(catchErrors(getPlaylist));

router.route('/check-update').post(catchErrors(checkUpdate));

module.exports = router;
