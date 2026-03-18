import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [task, setTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [dark, setDark] = useState(false);

  function getTodos() {
    fetch("http://localhost:5000/getTodos")
      .then(res => res.json())
      .then(data => setTodos(data));
  }

  function addTodo() {
    if (!task) return;

    fetch("http://localhost:5000/addTodo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task, priority })
    }).then(() => {
      getTodos();
      setTask("");
    });
  }

  function deleteTodo(id) {
    fetch(`http://localhost:5000/deleteTodo/${id}`, {
      method: "DELETE"
    }).then(() => getTodos());
  }

  function toggleTodo(id) {
    fetch(`http://localhost:5000/toggleTodo/${id}`, {
      method: "PUT"
    }).then(() => getTodos());
  }

  function editTodo(id) {
    fetch(`http://localhost:5000/editTodo/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task: editText, priority })
    }).then(() => {
      setEditingId(null);
      getTodos();
    });
  }

  useEffect(() => {
    getTodos();
  }, []);

  const filteredTodos = todos.filter(todo => {
    if (filter === "pending") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const completedCount = todos.filter(t => t.completed).length;
  const progress = todos.length ? (completedCount / todos.length) * 100 : 0;

  return (
    <div className={dark ? "app dark" : "app"}>
      <div className="container">

        {/* HEADER */}
        <div className="header">
          <h2>To-Do List</h2>
          <button className="toggle-btn" onClick={() => setDark(!dark)}>
            {dark ? "Light Mode" : "Dark Mode"}
          </button>
        </div>

        {/* INPUT */}
        <div className="input-box">
          <input
            placeholder="Add task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />

          <select onChange={(e) => setPriority(e.target.value)}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <button onClick={addTodo}>Add</button>
        </div>

        {/* FILTERS */}
        <div className="filters">
          <button onClick={() => setFilter("all")}>All</button>
          <button onClick={() => setFilter("pending")}>Pending</button>
          <button onClick={() => setFilter("completed")}>Completed</button>
        </div>

        {/* TASK LIST */}
        <div className="task-list">
          {filteredTodos.map(todo => (
            <div
  className={`task-card ${editingId === todo._id ? "editing" : ""}`}
  key={todo._id}
>

  <input
    type="checkbox"
    checked={todo.completed}
    onChange={() => toggleTodo(todo._id)}
  />

  {editingId === todo._id ? (
    <input
      className="edit-input"
      value={editText}
      onChange={(e) => setEditText(e.target.value)}
    />
  ) : (
    <span className={todo.completed ? "done" : ""}>
      {todo.task}
    </span>
  )}

  <span className={`priority ${(todo.priority || "medium").toLowerCase()}`}>
    {todo.priority || "Medium"}
  </span>

  <div className="actions">

    {editingId === todo._id ? (
      <button onClick={() => editTodo(todo._id)}>Save</button>
    ) : (
      <button onClick={() => {
        setEditingId(todo._id);
        setEditText(todo.task);
      }}>
        Edit
      </button>
    )}

    <button onClick={() => deleteTodo(todo._id)}>Delete</button>

  </div>
</div>
            




          ))}
        </div>

        {/* PROGRESS */}
        <div className="progress-box">
          <p>Progress {completedCount}/{todos.length}</p>
          <div className="progress-bar">
            <div style={{ width: `${progress}%` }}></div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;