
const express = require("express");
const router = express.Router();

const {
  getRuntimeHealth
} = require("../controllers/healthControllerTask33");

router.get("/", getRuntimeHealth);

module.exports = router;
