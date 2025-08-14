import Home from './pages/Home';
import { useQuery } from '@tanstack/react-query';
import { fetchUser } from './api/user';
import Login from './pages/Login';

export default function MainRoute() {
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchUser,
    retry: false,
  });
  console.log('MainRoute user:', user);
  if (userLoading) return <div>Loading...</div>;
  return (!userLoading && user?.isLoggedIn === false) ?  <Login /> : <Home />;
}