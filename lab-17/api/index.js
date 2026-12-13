// Vercel runs this file as one serverless function. Every /api/... request is sent here
// (see vercel.json) and handled by the same Express app that server.js uses locally.
module.exports = require("../notices-api-pg/app");
