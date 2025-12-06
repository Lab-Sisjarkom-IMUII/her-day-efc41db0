import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '@/lib/storage';
import Landing from './Landing';

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const user = storage.getCurrentUser();
    if (user) {
      navigate('/dashboard');
    }
  }, [navigate]);

  return <Landing />;
};

export default Index;
