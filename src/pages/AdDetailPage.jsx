import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';

const API_BASE = 'http://localhost:3000';
export default function AdDetailPage() {
  const { id } = useParams()
  const [ad, setAd] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showEmail, setShowEmail] = useState(false)

  useEffect(() => {
    fetch(`${API_BASE}/ads/${id}`)
    .then(res => res.json())
    .then(data => {
      setAd(data)
      setLoading(false)
    })
  }, [id]);

  if (loading) return <div>Зарузка...</div>
  
  return (
    <div>
      <h1>{ad.title}</h1>
      <p>{ad.description}</p>
      <p>{ad.price}</p>
      {ad.imageUrl && <img src={ad.imageUrl} alt={ad.title}/>}

      {!showEmail ? (
        <button onClick={() => setShowEmail(true)}>Показать email влыдельца</button>
      ): (
        <div>{ad.ownerEmail || ad.email}</div>
      )}
    </div>
  )
}
