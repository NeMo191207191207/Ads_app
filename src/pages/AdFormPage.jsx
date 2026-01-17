// src/pages/AdFormPage.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:3000';

export default function AdFormPage({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Загрузка данных при редактировании
  useEffect(() => {
    if (mode === 'edit' && id) {
      const token = localStorage.getItem('token');
      fetch(`${API_BASE}/ads/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(ad => {
          setTitle(ad.title || '');
          setDescription(ad.description || '');
          setPrice(ad.price?.toString() || '');
          setImageUrl(ad.imageUrl || '');
        })
        .catch(err => {
          console.error('Ошибка загрузки объявления:', err);
        });
    }
  }, [mode, id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    const token = localStorage.getItem('token');
    if (!token) {
      alert('Требуется авторизация');
      navigate('/auth');
      return;
    }

    const data = {
      title,
      description,
      price: Number(price),
      imageUrl: imageUrl || ''
    };

    try {
      let response;
      if (mode === 'create') {
        response = await fetch(`${API_BASE}/ads`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });
      } else {
        response = await fetch(`${API_BASE}/ads/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(data)
        });
      }

      const result = await response.json();

      if (!response.ok) {
        setErrors(result.errors || {});
        setLoading(false);
      } else {
        navigate('/my-ads');
      }
    } catch (err) {
      setErrors({ non_field: 'Нет связи с сервером' });
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>{mode === 'create' ? 'Создать объявление' : 'Редактировать объявление'}</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Название</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ border: errors.title ? '1px solid red' : '' }}
          />
          {errors.title && <div style={{ color: 'red' }}>{errors.title}</div>}
        </div>

        <div>
          <label>Описание</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ border: errors.description ? '1px solid red' : '' }}
          />
          {errors.description && <div style={{ color: 'red' }}>{errors.description}</div>}
        </div>

        <div>
          <label>Цена</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            style={{ border: errors.price ? '1px solid red' : '' }}
          />
          {errors.price && <div style={{ color: 'red' }}>{errors.price}</div>}
        </div>

        <div>
          <label>Изображение (URL)</label>
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            style={{ border: errors.imageUrl ? '1px solid red' : '' }}
          />
          {errors.imageUrl && <div style={{ color: 'red' }}>{errors.imageUrl}</div>}
        </div>

        {errors.non_field && <div style={{ color: 'red' }}>{errors.non_field}</div>}

        <button type="submit" disabled={loading}>
          {loading ? 'Загрузка...' : mode === 'create' ? 'Создать' : 'Сохранить'}
        </button>
      </form>
    </div>
  );
}