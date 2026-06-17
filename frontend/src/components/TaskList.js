import React, { useState } from 'react';

function TaskList({ tasks, token, onTaskUpdated, userRole }) {
  const [statusMap, setStatusMap] = useState({});
  const [error, setError] = useState('');

  const handleStatusChange = (taskId, value) => {
    setStatusMap((prev) => ({ ...prev, [taskId]: value }));
  };

  const handleUpdateStatus = async (taskId, newStatus) => {
    setError('');

    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to update task');
        return;
      }

      onTaskUpdated();
    } catch (error) {
      setError('Error updating task');
      console.error(error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    setError('');

    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { 'Authorization': token }
      });

      if (!response.ok) {
        setError('Failed to delete task');
        return;
      }

      onTaskUpdated();
    } catch (error) {
      setError('Error deleting task');
      console.error(error);
    }
  };

  return (
    <div className="task-list-container">
      <h2>Tasks</h2>
      {error && <div className="error-message">{error}</div>}
      {tasks.length === 0 ? (
        <p>No tasks available</p>
      ) : (
        <div className="task-grid">
          {tasks.map((task) => (
            <div key={task._id} className="task-card">
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <div className="task-meta">
                <span className={`priority priority-${task.priority}`}>{task.priority}</span>
                <span className={`status status-${task.status}`}>{task.status}</span>
              </div>
              {task.dueDate && (
                <p className="due-date">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
              )}
              {task.assignedUser && (
                <p>Assigned to: {task.assignedUser.name} ({task.assignedUser.role})</p>
              )}
              <div className="task-actions">
                {(userRole === 'admin' || userRole === 'manager') && (
                  <>
                    <select
                      value={statusMap[task._id] || task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button onClick={() => handleUpdateStatus(task._id, statusMap[task._id] || task.status)}>Update</button>
                    {userRole === 'admin' && (
                      <button onClick={() => handleDeleteTask(task._id)} className="delete-btn">Delete</button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskList;
