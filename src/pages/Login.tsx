import { useState } from 'react';
import { login } from '../api/user';
import './Login.css'
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

function Login() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userData = await login(form);
      alert('로그인 성공');
      queryClient.setQueryData(['currentUser'], userData.data);
      navigate('/home');
    } catch (error) {
      console.error('로그인 중 오류 발생:', error);
      alert('로그인 실패');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="title">로그인</div>
      <div className="loginFormContainer">
        <form className="loginForm" onSubmit={handleSubmit}>
          <input
            className="loginInput"
            type="email"
            name="email"
            placeholder="이메일"
            value={form.email}
            onChange={handleChange}
            required
          />
          <input
            className="loginInput"
            type="password"
            name="password"
            placeholder="비밀번호"
            value={form.password}
            onChange={handleChange}
            required
          />
          <button
            type="submit"
            className="loginButton"
            disabled={loading}>
            {loading ? '로그인 중..' : '로그인'}
          </button>
        </form>
      </div>
    </>
  );
}

export default Login
