import { X, ChevronLeft, ChevronRight, Download, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import './PhotoLightbox.css';

export default function PhotoLightbox({ photos, currentIndex, onClose, onNavigate }) {
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate('next');
      if (e.key === 'ArrowLeft') onNavigate('prev');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNavigate]);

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

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <div className="lightbox-actions">
        <button 
          className="lightbox-action-btn" 
          onClick={handleDownload}
          disabled={isDownloading}
          title="Download Photo"
        >
          {isDownloading ? <Loader2 size={24} className="animate-spin" /> : <Download size={24} />}
        </button>
        <button className="lightbox-close" onClick={onClose} title="Close">
          <X size={32} />
        </button>
      </div>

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
