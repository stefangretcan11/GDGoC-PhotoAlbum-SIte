import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import PhotoLightbox from '../components/PhotoLightbox';
import { Loader2, ArrowLeft, Calendar, Image as ImageIcon } from 'lucide-react';
import { cld } from '../cloudinary';
import { AdvancedImage } from '@cloudinary/react';
import { auto } from '@cloudinary/url-gen/actions/resize';
import './Album.css';

export default function Album() {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Lightbox State
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    async function fetchAlbumData() {
      try {
        // Fetch album metadata
        const albumDoc = await getDoc(doc(db, 'albums', id));
        if (albumDoc.exists()) {
          setAlbum({ id: albumDoc.id, ...albumDoc.data() });
        } else {
          console.error("Album not found");
        }

        // Fetch photos
        const q = query(collection(db, 'photos'), where('albumId', '==', id));
        const photosSnapshot = await getDocs(q);
        const fetchedPhotos = photosSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setPhotos(fetchedPhotos);

        // Update cover photo if none exists and photos were uploaded
        if (albumDoc.exists() && !albumDoc.data().coverPhotoUrl && fetchedPhotos.length > 0) {
          await updateDoc(doc(db, 'albums', id), {
            coverPhotoUrl: fetchedPhotos[0].url
          });
        }
      } catch (error) {
        console.error("Error fetching album data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchAlbumData();
  }, [id]);

  const openLightbox = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  
  const navigateLightbox = (direction) => {
    if (direction === 'next' && lightboxIndex < photos.length - 1) {
      setLightboxIndex(lightboxIndex + 1);
    } else if (direction === 'prev' && lightboxIndex > 0) {
      setLightboxIndex(lightboxIndex - 1);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <Loader2 className="animate-spin text-gradient" size={48} />
      </div>
    );
  }

  if (!album) {
    return (
      <div className="container empty-state glass-panel">
        <h2>Album not found</h2>
        <Link to="/" className="btn-primary mt-4">Return Home</Link>
      </div>
    );
  }

  return (
    <div className="album-page">
      <div className="container">
        <Link to="/" className="back-link">
          <ArrowLeft size={18} />
          Back to Archives
        </Link>
        
        <div className="album-header glass-panel">
          <h1 className="album-title-large">{album.title}</h1>
          <div className="album-meta-large">
            <span className="meta-item">
              <Calendar size={16} />
              {new Date(album.date).toLocaleDateString()}
            </span>
            <span className="meta-item">
              <ImageIcon size={16} />
              {photos.length} photos
            </span>
          </div>
        </div>

        {photos.length > 0 ? (
          <div className="masonry-grid">
            {photos.map((photo, index) => (
              <div 
                key={photo.id} 
                className="masonry-item"
                onClick={() => openLightbox(index)}
              >
                {photo.publicId ? (
                  <AdvancedImage 
                    cldImg={cld.image(photo.publicId).format('auto').quality('auto').resize(auto().width(600))} 
                    alt="Event" 
                    loading="lazy" 
                  />
                ) : (
                  <img src={photo.url} alt="Event" loading="lazy" />
                )}
                <div className="photo-overlay">
                  <ImageIcon className="text-white" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state glass-panel">
            <h2>No photos yet</h2>
            <p className="text-secondary">Photos for this album haven't been uploaded.</p>
          </div>
        )}
      </div>

      <PhotoLightbox 
        photos={photos}
        currentIndex={lightboxIndex}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
      />
    </div>
  );
}
