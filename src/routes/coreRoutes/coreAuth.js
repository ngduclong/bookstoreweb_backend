const express = require('express');

const router = express.Router();

const { catchErrors } = require('@/handlers/errorHandlers');
const adminAuth = require('@/controllers/coreControllers/adminAuth');

router.route('/login').post(catchErrors(adminAuth.login));

// router.route('/forgetpassword').post(catchErrors(adminAuth.forgetPassword));
// router.route('/resetpassword').post(catchErrors(adminAuth.resetPassword));

router.route('/logout').post(adminAuth.isValidAuthToken, catchErrors(adminAuth.logout));

router.route('/heathcheck').get(catchErrors(async (req, res) => {
  return res.status(200).json({
          status: 'Healthy'
      });
}));


module.exports = router;
