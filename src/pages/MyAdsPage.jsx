// src/pages/MyAdsPage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE = 'http://localhost:3000';

export default function MyAdsPage() {
  const [myAds, setMyAds] = useState([]);
  const [loading, setLoading] = useState(true); // ← лучше true по умолчанию

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(`${API_BASE}/ads/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json()) // ← ИСПРАВЛЕНО: добавлены скобки ()
      .then(data => {
        setMyAds(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Ошибка загрузки объявлений:', err);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Удалить объявление?')) return;

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`${API_BASE}/ads/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        setMyAds(prev => prev.filter(ad => ad.id !== id));
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Не удалось удалить объявление');
      }
    } catch (err) {
      alert('Ошибка сети');
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <h1>Мои объявления</h1>
      <Link to='/ads'>Все объявления</Link>
      {myAds.length === 0 ? (
        <p>У вас нет объявлений.</p>
      ) : (
        myAds.map(ad => (
          <div key={ad.id}>
            <h3>{ad.title}</h3>
            <p>{ad.description}</p>
            <p>{ad.price} ₽</p>
            {ad.imageUrl && <img src={ad.imageUrl} alt={ad.title} />} {/* ← ИСПРАВЛЕНО: было "as" */}
            <div>
              <Link to={`/ad/${ad.id}/edit`}>Редактировать</Link>
              <button onClick={() => handleDelete(ad.id)}>Удалить</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}