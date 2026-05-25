import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';
import './PhotoLightbox.css';

export default function PhotoLightbox({ photos, currentIndex, onClose, onNavigate }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate('next');
      if (e.key === 'ArrowLeft') onNavigate('prev');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNavigate]);

  if (currentIndex === null || !photos[currentIndex]) return null;

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <button className="lightbox-close" onClick={onClose}>
        <X size={32} />
      </button>

      <button 
        className="lightbox-nav prev" 
        onClick={(e) => { e.stopPropagation(); onNavigate('prev'); }}
        disabled={currentIndex === 0}
      >
        <ChevronLeft size={48} />
      </button>

      <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
        <img 
          src={photos[currentIndex].url} 
          alt="Event photo" 
          className="lightbox-image"
        />
      </div>

      <button 
        className="lightbox-nav next" 
        onClick={(e) => { e.stopPropagation(); onNavigate('next'); }}
        disabled={currentIndex === photos.length - 1}
      >
        <ChevronRight size={48} />
      </button>
    </div>
  );
}
