import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './App.css';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';
import { Login } from './pages/Login';
import { VerAutos } from './pages/verAutos';
import { EasterEgg } from './pages/EasterEgg';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Navigate to="/verAutos" replace />} />
              <Route path="/login" element={<Login />} />
              <Route
                path="/verAutos"
                element={
                  <ProtectedRoute>
                    <VerAutos />
                  </ProtectedRoute>
                }
              />
              <Route path="/easteregg" element={<EasterEgg />} />
              <Route path="*" element={<Navigate to="/verAutos" replace />} />
            </Routes>
          </main>
          <Toaster position="top-right" />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
