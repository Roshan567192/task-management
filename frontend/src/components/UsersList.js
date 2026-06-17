import React from 'react';

function UsersList({ users, userRole }) {
  return (
    <div className="users-list-container">
      <h2>Users</h2>
      {users.length === 0 ? (
        <p>No users available.</p>
      ) : (userRole === 'admin' || userRole === 'manager') ? (
        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge role-${user.role}`}>
                      {user.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="users-grid">
          {users.map((user) => (
            <div key={user._id} className="user-card">
              <h4>{user.name}</h4>
              <p>{user.email}</p>
              <span className={`role-badge role-${user.role}`}>{user.role}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UsersList;
