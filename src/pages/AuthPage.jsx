// src/pages/AuthPage.jsx
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';

const API_BASE = 'http://localhost:3000'; // ← замени на реальный хост на соревновании

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { setIsAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    let response;
    try {
      if (mode === 'login') {
        response = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
      } else {
        response = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
      }

      const data = await response.json();

      if (!response.ok) {
        // Ожидаем формат: { errors: { field: "message" } }
        setErrors(data.errors || { non_field: data.message || 'Ошибка запроса' });
        setLoading(false);
      } else {
        if (mode === 'login') {
          localStorage.setItem('token', data.token);
          setIsAuthenticated(true);
          navigate('/ads');
        } else {
          setMode('login');
          alert('Регистрация успешно прошла! Войдите в систему.');
        }
        setLoading(false);
      }
    } catch (err) {
      setErrors({ non_field: 'Нет связи с сервером' });
      setLoading(false);
    }
  };

  return (
    <div>
      <div>
        <button type="button" onClick={() => setMode('login')}>
          Войти
        </button>
        <button type="button" onClick={() => setMode('register')}>
          Регистрация
        </button>
      </div>

      <h2>{mode === 'login' ? 'Вход' : 'Регистрация'}</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ border: errors.email ? '1px solid red' : '' }}
          />
          {errors.email && <div style={{ color: 'red' }}>{errors.email}</div>}
        </div>

        <div>
          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ border: errors.password ? '1px solid red' : '' }}
          />
          {errors.password && <div style={{ color: 'red' }}>{errors.password}</div>}
        </div>

        {errors.non_field && <div style={{ color: 'red' }}>{errors.non_field}</div>}

        <button type="submit" disabled={loading}>
          {loading ? 'Загрузка...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
        </button>
      </form>
    </div>
  );
}