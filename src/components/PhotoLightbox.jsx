import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';
import './PhotoLightbox.css';

export default function PhotoLightbox({ photos, currentIndex, onClose, onNavigate }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape')      onClose();
      if (e.key === 'ArrowRight')  onNavigate('next');
      if (e.key === 'ArrowLeft')   onNavigate('prev');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNavigate]);

  if (currentIndex === null || !photos[currentIndex]) return null;

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      {/* Close */}
      <button className="lightbox-close" onClick={onClose} aria-label="Close lightbox">
        <X size={20} />
      </button>

      {/* Prev */}
      <button
        className="lightbox-nav prev"
        onClick={(e) => { e.stopPropagation(); onNavigate('prev'); }}
        disabled={currentIndex === 0}
        aria-label="Previous photo"
      >
        <ChevronLeft size={28} />
      </button>

      {/* Image */}
      <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
        <img
          key={currentIndex}
          src={photos[currentIndex].url}
          alt={`Photo ${currentIndex + 1}`}
          className="lightbox-image"
        />
      </div>

      {/* Next */}
      <button
        className="lightbox-nav next"
        onClick={(e) => { e.stopPropagation(); onNavigate('next'); }}
        disabled={currentIndex === photos.length - 1}
        aria-label="Next photo"
      >
        <ChevronRight size={28} />
      </button>

      {/* Counter */}
      <div className="lightbox-counter">
        {currentIndex + 1} / {photos.length}
      </div>
    </div>
  );
}
