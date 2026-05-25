import { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import AlbumCard from '../components/AlbumCard';
import { Loader2 } from 'lucide-react';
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
      <header className="hero-section">
        <div className="container hero-content">
          <h1 className="hero-title">
            Preserving our <span className="text-gradient">memories</span>
          </h1>
          <p className="hero-subtitle">
            Explore the official photo archive of Google Developer Groups on Campus - Technical University of Cluj Napoca.
          </p>
        </div>
      </header>

      <main className="container">
        {loading ? (
          <div className="loading-state">
            <Loader2 className="animate-spin text-gradient" size={48} />
          </div>
        ) : albums.length > 0 ? (
          <div className="albums-grid">
            {albums.map(album => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : (
          <div className="empty-state glass-panel">
            <h2>No albums found</h2>
            <p className="text-secondary">It looks like there are no photos archived yet.</p>
          </div>
        )}
      </main>
    </div>
  );
}
