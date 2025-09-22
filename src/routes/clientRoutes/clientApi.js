const express = require('express');
const { catchErrors } = require('@/handlers/errorHandlers');
const router = express.Router();

const updateStatus = require('@/controllers/clientControllers/updateStatus');
const getPlaylist = require('@/controllers/clientControllers/getPlaylist');
const checkUpdate = require('@/controllers/clientControllers/checkUpdate');

const liveAgent = require('@/controllers/clientControllers/liveAgent');
const checkUpdateAgent = require('@/controllers/clientControllers/checkUpdateAgent');

router.route('/live/:clientCode').post(catchErrors(updateStatus));
router.route('/playlist').post(catchErrors(getPlaylist));
router.route('/playlist/:bookstoreCode').post(catchErrors(getPlaylist));

router.route('/check-update').post(catchErrors(checkUpdate));

router.route('/live-agent').post(catchErrors(liveAgent));
router.route('/check-update-agent').post(catchErrors(checkUpdateAgent));


// ------------------- Routes V2 -------------------

const ScannerAlive = require('@/controllers/clientControllers/scanner/alive');
const ScannerPlaylist = require('@/controllers/clientControllers/scanner/playlist');
const ScannerCheckUpdate = require('@/controllers/clientControllers/scanner/checkUpdate');

const Agentlive = require('@/controllers/clientControllers/agent/alive');
const AgentcheckUpdate = require('@/controllers/clientControllers/agent/checkUpdate');

// ------------------- Device Scanner -------------------
router.route('/scanner/alive/:clientCode').post(catchErrors(ScannerAlive));
router.route('/scanner/playlist').post(catchErrors(ScannerPlaylist));
router.route('/scanner/playlist/:bookstoreCode').post(catchErrors(ScannerPlaylist));
router.route('/scanner/check-update').post(catchErrors(ScannerCheckUpdate));

// ------------------- AGENT -------------------
router.route('/agent/alive').post(catchErrors(Agentlive));
router.route('/agent/check-update').post(catchErrors(AgentcheckUpdate));


module.exports = router;
