
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  const [message, setMessage] = useState("");

  async function handleAuth(e) {
    e.preventDefault();

    const endpoint = isRegister ? "register" : "login";

    const body = isRegister
      ? { name, email, password }
      : { email, password };

    try {
      const response = await fetch(
        `${API}/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(body)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      if (isRegister) {
        setMessage("Account created. Please login.");
        setIsRegister(false);
      } else {
        localStorage.setItem("token", data.token);
        setToken(data.token);
        setMessage("");
      }
    } catch {
      setMessage("Cannot connect to backend");
    }
  }

  async function loadTasks() {
    try {
      const response = await fetch(`${API}/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setTasks(data);
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage("Cannot load tasks");
    }
  }

  useEffect(() => {
    if (token) {
      loadTasks();
    }
  }, [token]);

  async function addTask(e) {
    e.preventDefault();

    if (!title.trim()) return;

    const response = await fetch(`${API}/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        title,
        description,
        priority,
        dueDate: dueDate || null
      })
    });

    const data = await response.json();

    if (response.ok) {
      setTasks([data, ...tasks]);
      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");
    } else {
      setMessage(data.message);
    }
  }

  async function toggleTask(task) {
    const response = await fetch(
      `${API}/tasks/${task._id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          completed: !task.completed
        })
      }
    );

    const updatedTask = await response.json();

    if (response.ok) {
      setTasks(tasks.map((item) =>
        item._id === task._id ? updatedTask : item
      ));
    }
  }

  async function deleteTask(id) {
    const response = await fetch(`${API}/tasks/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (response.ok) {
      setTasks(tasks.filter((task) => task._id !== id));
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setToken("");
    setTasks([]);
  }

  if (!token) {
    return (
      <div className="auth-page">
        <form className="auth-card" onSubmit={handleAuth}>
          <h1>My To-Do List</h1>
          <p>Organize your day, one task at a time.</p>

          {isRegister && (
            <input
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">
            {isRegister ? "Create Account" : "Login"}
          </button>

          <p>{message}</p>

          <p>
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              className="link-button"
              onClick={() => {
                setIsRegister(!isRegister);
                setMessage("");
              }}
            >
              {isRegister ? "Login" : "Register"}
            </button>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <div>
          <h1>My Tasks</h1>
          <p>Stay organized and productive.</p>
        </div>

        <button onClick={logout}>Logout</button>
      </header>

      <form className="task-form" onSubmit={addTask}>
        <input
          placeholder="What do you need to do?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <input
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <button type="submit">Add Task</button>
      </form>

      <p>{message}</p>

      <div className="task-list">
        {tasks.map((task) => (
          <div className="task-card" key={task._id}>
            <div>
              <h3 className={task.completed ? "completed" : ""}>
                {task.title}
              </h3>

              <p>{task.description}</p>

              <small>
                Priority: {task.priority}
                {task.dueDate &&
                  ` | Due: ${task.dueDate.slice(0, 10)}`}
              </small>
            </div>

            <div className="task-actions">
              <button onClick={() => toggleTask(task)}>
                {task.completed ? "Undo" : "Complete"}
              </button>

              <button onClick={() => deleteTask(task._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
