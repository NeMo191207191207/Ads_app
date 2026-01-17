// src/pages/AdsPage.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './../App';

const API_BASE = 'http://localhost:3000';


export default function AdsPage({isAuthenticated}) {
  const auth =  useContext(AuthContext);
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('date'); // 'date', 'price-asc', 'price-desc'

  useEffect(() => {
    fetch(`${API_BASE}/ads`)
      .then(res => res.json())
      .then(data => {
        setAds(data);
        setLoading(false);
      });
  }, []);

  const sortedAds = [...ads].sort((a, b) => {
    if (sort === 'date') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sort === 'price-asc') {
      return a.price - b.price;
    } else if (sort === 'price-desc') {
      return b.price - a.price;
    }
    return 0;
  });

  // WebSocket
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3000');
    
    ws.onopen = () => {
      console.log('✅ WebSocket подключен');
    };
    
    ws.onmessage = (event) => {
      const newAd = JSON.parse(event.data);
      setAds(prev => {
        if (prev.some(ad => ad.id === newAd.id)) return prev;
        return [newAd, ...prev];
      });
    };
    
    ws.onerror = (error) => {
      console.log('❌ WebSocket ошибка:', error);
    };
    
    ws.onclose = () => {
      console.log('❌ WebSocket отключен');
    };
    
    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);
  
  if (loading) return <div>Загрузка...</div>;
  
  return (
    <div>
      <div>
        <button onClick={() => setSort('date')}>По дате</button>
        <button onClick={() => setSort('price-asc')}>Цена ↑</button>
        <button onClick={() => setSort('price-desc')}>Цена ↓</button>
        <Link to='/ad/new'>Создать объявление</Link>
      { auth.isAuthenticated ? <button onClick={() => auth.setIsAuthenticated(false)}>Выйти</button> : <Link to='/auth'>Войти</Link>}
      </div>

      <div>
        {sortedAds.map(ad => (
          <div key={ad.id} style={{ border: '1px solid #ccc', margin: '10px', padding: '10px' }}>
            {ad.imageUrl && <img src={ad.imageUrl} alt={ad.title} style={{ width: '100px', height: '100px', objectFit: 'cover' }} />}
            <h3>{ad.title}</h3>
            <p>{ad.description}</p>
            <p>{ad.price} ₽</p>
            <Link to={`/ad/${ad.id}`}>Подробнее</Link>
          </div>
        ))}
      </div>

    </div>
  );
}