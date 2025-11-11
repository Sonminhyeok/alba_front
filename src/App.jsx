import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './components/login';
import WorkRecordList from './components/WorkRecordList';
import WorkRecordForm from './components/WorkRecordForm';
import WorkRecordEdit from './components/WorkRecordEdit';
import WorkRecordDateRange from './components/WorkRecordDateRange';
import ProtectedRoute from './components/ProtectedRoute';
import { checkAuth, logout } from './api/authApi';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 페이지 로드 시 인증 상태 확인
    const verifyAuth = async () => {
      try {
        const response = await checkAuth();
        setIsAuthenticated(response.authenticated);
        if (response.authenticated) {
          setUsername(response.username);
        }
      } catch (error) {
        console.error('인증 확인 실패:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    verifyAuth();
  }, []);

  const handleLoginSuccess = (user) => {
    setIsAuthenticated(true);
    setUsername(user);
  };

  const handleLogout = async () => {
    if (window.confirm('로그아웃 하시겠습니까?')) {
      try {
        await logout();
        setIsAuthenticated(false);
        setUsername('');
      } catch (error) {
        console.error('로그아웃 실패:', error);
        alert('로그아웃 중 오류가 발생했습니다.');
      }
    }
  };

  if (isLoading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <Router>
      <div className="App">
        {isAuthenticated && (
          <div className="app-header">
            <span>환영합니다, {username}님</span>
            <button onClick={handleLogout} className="btn-logout">
              로그아웃
            </button>
          </div>
        )}
        
        <Routes>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? 
                <Navigate to="/" replace /> : 
                <Login onLoginSuccess={handleLoginSuccess} />
            } 
          />
          
          <Route 
            path="/" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <WorkRecordList />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/create" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <WorkRecordForm />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/edit/:id" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <WorkRecordEdit />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/date-range" 
            element={
              <ProtectedRoute isAuthenticated={isAuthenticated}>
                <WorkRecordDateRange />
              </ProtectedRoute>
            } 
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;