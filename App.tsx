import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import StudentDashboard from './components/StudentDashboard';
import { Bus, LogOut, User } from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <div className="min-h-screen">
      {user && (
        <nav className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center mb-8 mx-4 mt-4 rounded-2xl">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <Bus size={24} />
            </div>
            <h1 className="text-xl font-bold title-gradient">HostelBus Pro</h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-slate-600">
              <User size={18} />
              <span className="font-medium">{user.name || user.username}</span>
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                {user.isAdmin ? 'Admin' : 'Student'}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-red-500 hover:text-red-700 font-semibold transition-colors"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </nav>
      )}

      <main className="container mx-auto px-4 pb-12">
        {!user ? (
          <Login onLogin={handleLogin} />
        ) : user.isAdmin ? (
          <AdminDashboard />
        ) : (
          <StudentDashboard user={user} />
        )}
      </main>
    </div>
  );
}

export default App;
