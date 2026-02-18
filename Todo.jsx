import { useEffect, useMemo, useRef, useState } from "react";
import "./Todo.css";

export default function Todo() {
  const [theme, setTheme] = useState("dark");
  const [view, setView] = useState("all");

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [notes, setNotes] = useState("");

  const [todos, setTodos] = useState(() => {
    const s = localStorage.getItem("todos");
    return s ? JSON.parse(s) : [];
  });

  const [snack, setSnack] = useState(null);
  const dragFrom = useRef(null);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const todayStr = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    if (view === "today") return todos.filter(t => t.date === todayStr);
    if (view === "overdue") return todos.filter(t => t.date && t.date < todayStr && !t.done);
    return todos;
  }, [todos, view]);

  const completed = todos.filter(t => t.done).length;

  const addTodo = () => {
    if (!title.trim()) return;
    setTodos(prev => [
      ...prev,
      { id: Date.now(), title, date, priority, notes, done: false, open: false }
    ]);
    setTitle(""); setDate(""); setNotes("");
  };

  const toggleDone = (id) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const toggleNotes = (id) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, open: !t.open } : t));
  };

  const removeTodo = (id) => {
    const removed = todos.find(t => t.id === id);
    setTodos(prev => prev.filter(t => t.id !== id));
    setSnack(removed);
    setTimeout(() => setSnack(null), 4000);
  };

  const undoDelete = () => {
    if (!snack) return;
    setTodos(prev => [...prev, snack]);
    setSnack(null);
  };

  const onDragStart = (i) => (dragFrom.current = i);
  const onDrop = (i) => {
    const arr = [...todos];
    const item = arr.splice(dragFrom.current, 1)[0];
    arr.splice(i, 0, item);
    setTodos(arr);
  };

  return (
    <div className={`todo-app ${theme}`}>
      <div className="bg-anim" />

      <div className="page">
        <div className="card header glow">
          <h1 className="glow-text">Study Planner ✨</h1>
          <button className="btn primary" onClick={() => setTheme(t => t === "dark" ? "light" : "dark")}>
            {theme === "dark" ? "🌞 Light Mode" : "🌙 Dark Mode"}
          </button>
        </div>

        <div className="card filters glow">
          <button className={`btn pill ${view==="all"?"active":""}`} onClick={()=>setView("all")}>📋 All</button>
          <button className={`btn pill ${view==="today"?"active":""}`} onClick={()=>setView("today")}>📅 Today</button>
          <button className={`btn pill ${view==="overdue"?"active":""}`} onClick={()=>setView("overdue")}>⏰ Overdue</button>
        </div>

        <div className="card stats glow">
          🔥 Streak Today: 1 &nbsp; | &nbsp; ✅ Completed: {completed}
        </div>

        <div className="card add-card glow">
          <h3>➕ Add New Task</h3>
          <div className="add-grid">
            <input placeholder="✍️ Task title" value={title} onChange={e=>setTitle(e.target.value)} />
            <input type="date" value={date} onChange={e=>setDate(e.target.value)} />
            <select value={priority} onChange={e=>setPriority(e.target.value)}>
              <option>Low</option><option>Medium</option><option>High</option>
            </select>
            <input placeholder="📝 Notes (optional)" value={notes} onChange={e=>setNotes(e.target.value)} />
            <button className="btn success full" onClick={addTodo}>➕ Add Task</button>
          </div>
        </div>

        <ul className="list">
          {filtered.map((t, i) => (
            <li key={t.id}
                className={`item glow ${t.done ? "done" : ""}`}
                draggable
                onDragStart={() => onDragStart(i)}
                onDragOver={e => e.preventDefault()}
                onDrop={() => onDrop(i)}>
              <div className="item-main">
                <label>
                  <input type="checkbox" checked={t.done} onChange={() => toggleDone(t.id)} />
                  <span className="title">{t.title}</span>
                </label>
                <div className="meta">
                  {t.date && <span className="badge">📅 {t.date}</span>}
                  <span className={`badge ${t.priority.toLowerCase()}`}>⭐ {t.priority}</span>
                </div>
              </div>

              <div className="item-actions">
                <button className="btn ghost" onClick={() => toggleNotes(t.id)}>📝</button>
                <button className="btn danger" onClick={() => removeTodo(t.id)}>🗑️</button>
              </div>

              {t.open && t.notes && (
                <div className="notes-panel">
                  <b>Notes:</b>
                  <p>{t.notes}</p>
                </div>
              )}
            </li>
          ))}
        </ul>

        {snack && (
          <div className="snackbar glow">
            Task deleted
            <button className="btn link" onClick={undoDelete}>Undo</button>
          </div>
        )}
      </div>
    </div>
  );
}
