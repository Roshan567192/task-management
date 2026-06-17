import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './components/Login';
import Register from './components/Register';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import UsersList from './components/UsersList';
import Dashboard from './components/Dashboard';
import UserManagement from './components/UserManagement';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [isRegistering, setIsRegistering] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;
  const [users, setUsers] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    tasksCreated: 0,
    tasksAssigned: 0,
    assignedTasks: 0,
  });

  useEffect(() => {
    if (token) {
      fetchTasks();
      if (user?.role === 'admin' || user?.role === 'manager') {
        fetchUsers();
      }
    }
  }, [token, user, page, searchTerm, statusFilter]);

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('title', searchTerm);
      if (statusFilter) params.append('status', statusFilter);
      params.append('page', page);
      params.append('limit', limit);

      const response = await fetch(`http://localhost:5000/api/tasks?${params.toString()}`, {
        headers: { 'Authorization': token }
      });
      const data = await response.json();
      const taskList = data.tasks || data;
      setTasks(taskList);
      setTotalPages(Math.max(1, Math.ceil((data.total ?? taskList.length) / limit)));
      setPage(data.page || page);
      updateDashboardStats(taskList, users);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/users', {
        headers: { 'Authorization': token }
      });
      const data = await response.json();
      if (response.ok) {
        setUsers(data);
        updateDashboardStats(tasks, data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const updateDashboardStats = (tasksData, usersData) => {
    const roleName = user?.role;
    const userId = user?.id;
    const stats = {
      totalUsers: 0,
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
      tasksCreated: 0,
      tasksAssigned: 0,
      assignedTasks: 0,
    };

    if (roleName === 'admin') {
      stats.totalUsers = usersData.length;
      stats.totalTasks = tasksData.length;
      stats.completedTasks = tasksData.filter((task) => task.status === 'completed').length;
      stats.pendingTasks = tasksData.filter((task) => task.status !== 'completed').length;
    } else if (roleName === 'manager') {
      stats.tasksCreated = tasksData.filter(
        (task) => task.createdBy?._id === userId || task.createdBy === userId
      ).length;
      stats.tasksAssigned = tasksData.filter(
        (task) => task.assignedUser?._id === userId || task.assignedUser === userId
      ).length;
    } else {
      stats.assignedTasks = tasksData.length;
      stats.completedTasks = tasksData.filter((task) => task.status === 'completed').length;
    }

    setDashboardStats(stats);
  };

  const handleLogin = (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setToken(token);
    setUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setTasks([]);
    setUsers([]);
  };

  const handleTaskCreated = () => {
    setPage(1);
    fetchTasks();
  };

  const handleTaskUpdated = () => {
    fetchTasks();
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const goToPage = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
  };

  if (!token) {
    return (
      <div className="App">
        {isRegistering ? (
          <div>
            <Register onRegister={handleLogin} />
            <p>Already have an account? <button onClick={() => setIsRegistering(false)}>Login</button></p>
          </div>
        ) : (
          <div>
            <Login onLogin={handleLogin} />
            <p>Don't have an account? <button onClick={() => setIsRegistering(true)}>Register</button></p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>Task Manager</h1>
        <div className="user-info">
          <span>Welcome, {user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>
      <main className="App-main">
        <Dashboard role={user?.role} stats={dashboardStats} />

        {(user?.role === 'admin' || user?.role === 'manager') && (
          <TaskForm onTaskCreated={handleTaskCreated} token={token} />
        )}

        {user?.role === 'admin' && (
          <UserManagement users={users} token={token} onUsersChanged={fetchUsers} currentUserId={user?.id} />
        )}

        {(user?.role === 'admin' || user?.role === 'manager') && (
          <UsersList users={users} userRole={user?.role} />
        )}

        <div className="task-controls">
          <div className="task-search">
            <input
              type="text"
              placeholder="Search by title"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
            <select value={statusFilter} onChange={(e) => handleStatusFilterChange(e.target.value)}>
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <TaskList tasks={tasks} token={token} onTaskUpdated={handleTaskUpdated} userRole={user?.role} userId={user?.id} />

        <div className="pagination-controls">
          <button disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
            Next
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;
