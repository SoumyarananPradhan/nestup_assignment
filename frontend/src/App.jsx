import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import MemberDashboard from './pages/MemberDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  // We declare this exactly once. Set it to 'admin' to see your new graph!
  const [userRole, setUserRole] = useState('admin'); 

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-8">
        <header className="mb-8 border-b pb-4 flex justify-between items-center max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold text-blue-600">NestUp Tracker</h1>
            <div className="text-sm font-medium bg-gray-200 px-3 py-1 rounded uppercase tracking-wide">
                Role: {userRole}
            </div>
        </header>

        <main className="max-w-6xl mx-auto">
            <Routes>
            {/* I updated this element to render the AdminDashboard component */}
            <Route 
                path="/admin" 
                element={userRole === 'admin' ? <AdminDashboard /> : <Navigate to="/member" />} 
            />
            <Route 
                path="/member" 
                element={userRole === 'member' ? <MemberDashboard /> : <Navigate to="/admin" />} 
            />
            <Route path="*" element={<Navigate to={userRole === 'admin' ? '/admin' : '/member'} />} />
            </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;