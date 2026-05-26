import { X, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import './PhotoLightbox.css';

export default function PhotoLightbox({ photos, currentIndex, onClose, onNavigate }) {
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (currentIndex === null) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape')      onClose();
      if (e.key === 'ArrowRight')  onNavigate('next');
      if (e.key === 'ArrowLeft')   onNavigate('prev');
    };
    window.addEventListener('keydown', handleKeyDown);

    // Prevent body scrolling while lightbox is open
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [currentIndex, onClose, onNavigate]);

  const handleDownload = async (e) => {
    e.stopPropagation();
    setIsDownloading(true);
    try {
      const response = await fetch(photos[currentIndex].url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `photo_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed", error);
      // Fallback
      window.open(photos[currentIndex].url, '_blank');
    } finally {
      setIsDownloading(false);
    }
  };

  if (currentIndex === null || !photos[currentIndex]) return null;

  const handleDownload = async (e) => {
    e.stopPropagation();
    const photo = photos[currentIndex];
    if (!photo) return;
    
    try {
      const response = await fetch(photo.url);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `gdg-photo-${currentIndex + 1}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(photo.url, '_blank');
    }
  };

  return createPortal(
    <div className="lightbox-overlay" onClick={onClose}>
      {/* Close */}
      <button className="lightbox-close" onClick={onClose} aria-label="Close lightbox">
        <X size={20} />
      </button>

      {/* Download */}
      <button className="lightbox-download" onClick={handleDownload} aria-label="Download photo">
        <Download size={20} />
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
    </div>,
    document.body
  );
}
