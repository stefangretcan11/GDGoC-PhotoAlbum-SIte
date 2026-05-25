import { Link } from 'react-router-dom';
import { Image } from 'lucide-react';
import './AlbumCard.css';

export default function AlbumCard({ album, index = 0 }) {
  return (
    <Link
      to={`/album/${album.id}`}
      className="album-card"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Cover as Background */}
      <div className="album-cover">
        {album.coverPhotoUrl ? (
          <img src={album.coverPhotoUrl} alt={album.title} loading="lazy" />
        ) : (
          <div className="album-cover-placeholder">
            <Image size={40} />
            <span>No Cover</span>
          </div>
        )}
      </div>

      {/* Info overlaid on bottom left */}
      <div className="album-info">
        <span className="album-eyebrow">
          {new Date(album.date).toLocaleDateString('en-GB', {
            day: 'numeric', month: 'short', year: 'numeric'
          })}
        </span>
        <h3 className="album-title">{album.title}</h3>
      </div>
    </Link>
  );
}
