import React from 'react';

function Dashboard({ role, stats }) {
  const cards = [];

  if (role === 'admin') {
    cards.push(
      { label: 'Total Users', value: stats.totalUsers },
      { label: 'Total Tasks', value: stats.totalTasks },
      { label: 'Completed Tasks', value: stats.completedTasks },
      { label: 'Pending Tasks', value: stats.pendingTasks }
    );
  } else if (role === 'manager') {
    cards.push(
      { label: 'Tasks Created', value: stats.tasksCreated },
      { label: 'Tasks Assigned', value: stats.tasksAssigned }
    );
  } else {
    cards.push(
      { label: 'Assigned Tasks', value: stats.assignedTasks },
      { label: 'Completed Tasks', value: stats.completedTasks }
    );
  }

  return (
    <div className="dashboard-container">
      <h2>{role.charAt(0).toUpperCase() + role.slice(1)} Dashboard</h2>
      <div className="dashboard-grid">
        {cards.map((card) => (
          <div key={card.label} className="dashboard-card">
            <span className="dashboard-label">{card.label}</span>
            <strong>{card.value ?? 0}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
