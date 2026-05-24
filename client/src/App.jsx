import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes.jsx';
import { loadProfile } from './redux/slices/authSlice.js';

function App() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(loadProfile());
  }, [dispatch]);

  return <AppRoutes user={user} />;
}

export default App;
