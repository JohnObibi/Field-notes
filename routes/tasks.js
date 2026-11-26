const express = require("express");

const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskControllers");

const router = express.Router();

//(CRUD) operations for tasks
// Create- POST, Read- GET, Update- Put/Patch, Delete- Delete
router.route("/").get(getAllTasks).post(createTask);
router.route("/:id").get(getTaskById).patch(updateTask).delete(deleteTask);

module.exports = router;
