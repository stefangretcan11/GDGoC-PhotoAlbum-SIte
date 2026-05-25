import { Link } from 'react-router-dom';
import { Image, Calendar } from 'lucide-react';
import './AlbumCard.css';

export default function AlbumCard({ album }) {
  return (
    <Link to={`/album/${album.id}`} className="album-card glass-panel">
      <div className="album-cover">
        {album.coverPhotoUrl ? (
          <img src={album.coverPhotoUrl} alt={album.title} loading="lazy" />
        ) : (
          <div className="album-cover-placeholder">
            <Image size={48} className="text-secondary" />
          </div>
        )}
        <div className="album-overlay">
          <span className="view-text">View Album</span>
        </div>
      </div>
      <div className="album-info">
        <h3 className="album-title">{album.title}</h3>
        <div className="album-meta">
          <Calendar size={14} />
          <span>{new Date(album.date).toLocaleDateString()}</span>
        </div>
      </div>
    </Link>
  );
}
