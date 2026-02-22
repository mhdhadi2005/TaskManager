import { useState } from 'react';

// Dedicated task list with create + status update controls.
export default function TasksView({ tasks, onCreateTask, onUpdateTask }) {
  const [form, setForm] = useState({ name: '', description: '', dueDate: '', status: 'to-do' });

  return (
    <div className="panel">
      <h2>Tasks</h2>
      <div className="task-form">
        <input placeholder="Task name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option value="to-do">To-do</option>
          <option value="done">Done</option>
        </select>
        <button onClick={() => { if (form.name.trim()) { onCreateTask(form); setForm({ name: '', description: '', dueDate: '', status: 'to-do' }); } }}>Add Task</button>
      </div>

      <div className="task-table">
        <div className="task-row header"><strong>Name</strong><strong>Description</strong><strong>Due</strong><strong>Status</strong></div>
        {tasks.map((task) => (
          <div key={task.id} className="task-row">
            <span>{task.name}</span>
            <span>{task.description || '-'}</span>
            <span>{task.due_date || '-'}</span>
            <select value={task.status} onChange={(e) => onUpdateTask(task.id, { status: e.target.value })}>
              <option value="to-do">To-do</option>
              <option value="done">Done</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
