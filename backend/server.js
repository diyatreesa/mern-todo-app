import express from "express";
import mongoose from "mongoose";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

// CONNECT DB
mongoose.connect("mongodb://localhost:27017/todoDB")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// SCHEMA
const todoSchema = new mongoose.Schema({
  task: String,
  completed: Boolean,
  priority: {
    type: String,
    default: "Medium"
  }
});

const Todo = mongoose.model("Todo", todoSchema);

// ADD
app.post("/addTodo", async (req, res) => {
  const todo = new Todo({
    task: req.body.task,
    completed: false,
    priority: req.body.priority || "Medium"
  });

  await todo.save();
  res.json(todo);
});

// GET
app.get("/getTodos", async (req, res) => {
  const todos = await Todo.find();
  res.json(todos);
});

// DELETE
app.delete("/deleteTodo/:id", async (req, res) => {
  await Todo.findByIdAndDelete(req.params.id);
  res.json("Deleted");
});

// TOGGLE
app.put("/toggleTodo/:id", async (req, res) => {
  const todo = await Todo.findById(req.params.id);
  todo.completed = !todo.completed;
  await todo.save();
  res.json(todo);
});

// EDIT
app.put("/editTodo/:id", async (req, res) => {
  await Todo.findByIdAndUpdate(req.params.id, {
    task: req.body.task,
    priority: req.body.priority
  });
  res.json("Updated");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});