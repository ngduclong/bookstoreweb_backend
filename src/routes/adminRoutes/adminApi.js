const express = require('express');
const { catchErrors } = require('@/handlers/errorHandlers');
const router = express.Router();

const adminControllers = require('@/controllers/adminControllers');
const { routesAdminList } = require('@/models/utils');

const routerApp = (entity, controller) => {
  router.route(`/${entity}/create/:code`).post(catchErrors(controller['create']));
  // router.route(`/${entity}/read/:code/:id`).get(catchErrors(controller['read']));
  router.route(`/${entity}/update/:code/:id`).patch(catchErrors(controller['update']));
  router.route(`/${entity}/delete/:code`).delete(catchErrors(controller['delete']));
  router.route(`/${entity}/list/:code`).post(catchErrors(controller['list']));
  router.route(`/${entity}/listAll/:code`).post(catchErrors(controller['listAll']));
};

routesAdminList.forEach(({ entity, controllerName }) => {
  const controller = adminControllers[controllerName];
  routerApp(entity, controller);
});

module.exports = router;
