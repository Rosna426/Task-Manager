// src/App.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  // State variables
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Fetch all tasks when component mounts
  useEffect(() => {
    fetchTasks();
  }, []);

  // API base URL - adjust port if your backend runs on different port
  const API_URL = 'http://localhost:5000/api/tasks';

  // Fetch all tasks from backend
  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_URL);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      alert('Failed to fetch tasks');
    }
  };

  // Add a new task
  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Please enter a task title');
      return;
    }

    try {
      await axios.post(API_URL, {
        title: title.trim(),
        description: description.trim()
      });
      
      // Clear form and refresh task list
      setTitle('');
      setDescription('');
      fetchTasks();
    } catch (error) {
      console.error('Error adding task:', error);
      alert('Failed to add task');
    }
  };

  // Delete a task
  const deleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await axios.delete(`${API_URL}/${taskId}`);
        fetchTasks();
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task');
      }
    }
  };

  // Toggle task completion status
  const toggleTaskCompletion = async (taskId, currentStatus) => {
    try {
      await axios.put(`${API_URL}/${taskId}`, {
        completed: !currentStatus
      });
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update task');
    }
  };

  // Start editing a task
  const startEdit = (task) => {
    setEditingTask(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingTask(null);
    setEditTitle('');
    setEditDescription('');
  };

  // Save edited task
  const saveEdit = async (taskId) => {
    if (!editTitle.trim()) {
      alert('Please enter a task title');
      return;
    }

    try {
      await axios.put(`${API_URL}/${taskId}`, {
        title: editTitle.trim(),
        description: editDescription.trim()
      });
      
      // Reset editing state and refresh tasks
      setEditingTask(null);
      setEditTitle('');
      setEditDescription('');
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update task');
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Task Manager</h1>
        <p>A Simple MERN Stack Application</p>
      </header>

      <main className="main-container">
        {/* Add Task Form */}
        <section className="add-task-section">
          <h2>Add New Task</h2>
          <form onSubmit={addTask} className="task-form">
            <div className="form-group">
              <input
                type="text"
                placeholder="Enter task title *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="form-input"
                required
              />
            </div>
            <div className="form-group">
              <textarea
                placeholder="Enter task description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="form-textarea"
                rows="3"
              />
            </div>
            <button type="submit" className="btn-primary">
              Add Task
            </button>
          </form>
        </section>

        {/* Tasks List */}
        <section className="tasks-section">
          <h2>Your Tasks ({tasks.length})</h2>
          {tasks.length === 0 ? (
            <p className="no-tasks">No tasks yet. Add your first task above!</p>
          ) : (
            <div className="tasks-list">
              {tasks.map((task) => (
                <div 
                  key={task._id} 
                  className={`task-item ${task.completed ? 'completed' : ''}`}
                >
                  {editingTask === task._id ? (
                    // Edit Mode
                    <div className="edit-form">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="form-input"
                      />
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="form-textarea"
                        rows="2"
                      />
                      <div className="edit-actions">
                        <button 
                          onClick={() => saveEdit(task._id)}
                          className="btn-save"
                        >
                          Save
                        </button>
                        <button 
                          onClick={cancelEdit}
                          className="btn-cancel"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <>
                      <div className="task-content">
                        <h3 className="task-title">{task.title}</h3>
                        {task.description && (
                          <p className="task-description">{task.description}</p>
                        )}
                        <div className="task-meta">
                          <span className="task-date">
                            Created: {new Date(task.createdAt).toLocaleDateString()}
                          </span>
                          <span className={`task-status ${task.completed ? 'completed' : 'pending'}`}>
                            {task.completed ? 'Completed' : 'Pending'}
                          </span>
                        </div>
                      </div>
                      <div className="task-actions">
                        <button
                          onClick={() => toggleTaskCompletion(task._id, task.completed)}
                          className={`btn-status ${task.completed ? 'btn-incomplete' : 'btn-complete'}`}
                        >
                          {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
                        </button>
                        <button
                          onClick={() => startEdit(task)}
                          className="btn-edit"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteTask(task._id)}
                          className="btn-delete"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="App-footer">
        <p>Task Manager - MERN Stack Internship Project</p>
      </footer>
    </div>
  );
}

export default App;