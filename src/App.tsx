import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './components/AuthProvider';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import WorksheetForm from './pages/WorksheetForm';
import WorksheetDetail from './pages/WorksheetDetail';
import LoginPage from './pages/LoginPage';

function AppRoutes() {
  const { authed } = useAuth();

  if (!authed) {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="add" element={<WorksheetForm />} />
        <Route path="edit/:code" element={<WorksheetForm />} />
        <Route path="view/:code" element={<WorksheetDetail />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
