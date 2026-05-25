import { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import AlbumCard from '../components/AlbumCard';
import { Loader2, Camera } from 'lucide-react';
import './Home.css';

export default function Home() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAlbums() {
      try {
        const q = query(collection(db, 'albums'), orderBy('date', 'desc'));
        const querySnapshot = await getDocs(q);
        const albumsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setAlbums(albumsData);
      } catch (error) {
        console.error("Error fetching albums:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchAlbums();
  }, []);

  return (
    <div className="home-container">

      {/* Aurora glow — Gemini-style gradient behind hero text */}
      <div className="hero-aurora-wrap">
        <div className="hero-aurora" />
      </div>

      {/* Hero */}
      <header className="hero-section">
        <div className="container hero-content">

          {/* Eyebrow with 4 pulsing GDG dots */}
          <div className="hero-eyebrow">
            <div className="hero-eyebrow-dots">
              <span className="d-blue" />
              <span className="d-red" />
              <span className="d-yellow" />
              <span className="d-green" />
            </div>
            Google Developer Groups on Campus · UTCN
          </div>

          {/* Title with colored word fragments */}
          <h1 className="hero-title">
            Preserving our <span className="c-blue">memories</span>
          </h1>

          <p className="hero-subtitle">
            Explore the official photo archive of GDGoC — Technical University of Cluj-Napoca. Relive hackathons, workshops, and community moments.
          </p>
        </div>
      </header>

      {/* Albums */}
      <main className="container">
        {loading ? (
          <div className="loading-state">
            <Loader2 className="animate-spin" size={40} color="var(--gdg-blue)" />
            <span>Loading archives…</span>
          </div>
        ) : albums.length > 0 ? (
          <>
            <div className="section-header">
              <h2 className="section-title">All Albums</h2>
              <span className="section-count">{albums.length} album{albums.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="albums-grid">
              {albums.map((album, i) => (
                <AlbumCard key={album.id} album={album} index={i} />
              ))}
            </div>
          </>
        ) : (
          <div className="empty-state glass-panel">
            <div className="empty-icon">
              <Camera size={32} />
            </div>
            <h2>No albums yet</h2>
            <p>Photos from our events will appear here once an admin uploads them.</p>
          </div>
        )}
      </main>
    </div>
  );
}
