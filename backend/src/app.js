const express = require("express");
const cors = require("cors");
const apiRouter = require("./api/routes");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

app.use("/api", apiRouter);

module.exports = app;
