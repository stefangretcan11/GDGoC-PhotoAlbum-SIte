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
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    async function fetchAlbumData() {
      try {
        const albumDoc = await getDoc(doc(db, 'albums', id));
        if (albumDoc.exists()) {
          setAlbum({ id: albumDoc.id, ...albumDoc.data() });
        }
        const q = query(collection(db, 'photos'), where('albumId', '==', id));
        const photosSnapshot = await getDocs(q);
        const fetchedPhotos = photosSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setPhotos(fetchedPhotos);

        if (albumDoc.exists() && !albumDoc.data().coverPhotoUrl && fetchedPhotos.length > 0) {
          await updateDoc(doc(db, 'albums', id), { coverPhotoUrl: fetchedPhotos[0].url });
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
      <div className="page-container animate-reveal">
        <div className="loading-state">
          <Loader2 className="animate-spin" size={44} color="var(--gdg-blue)" />
          <span>Loading album…</span>
        </div>
      </div>
    );
  }

  if (!album) {
    return (
      <div className="page-container animate-reveal">
        <div className="container empty-state glass-panel">
          <div className="empty-icon"><ImageIcon size={32} /></div>
          <h2>Album not found</h2>
          <p>This album may have been removed or doesn't exist.</p>
          <Link to="/" className="btn-primary mt-4">← Back to Archives</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="album-page page-container animate-reveal">
      {/* Edge-to-edge Cover Header */}
      <div className="album-cover-hero">
        {album.coverPhotoUrl ? (
          <img src={album.coverPhotoUrl} alt="Cover" className="album-cover-hero-img" />
        ) : (
          <div className="album-cover-hero-placeholder" />
        )}
        
        {/* Back Button Overlay */}
        <Link to="/" className="back-link-overlay">
          <ArrowLeft size={18} />
        </Link>

        {/* Title Overlay */}
        <div className="album-cover-hero-content">
          <h1 className="album-title-large">{album.title}</h1>
          <div className="album-meta-large">
            <span className="meta-item">
              <Calendar size={14} />
              {new Date(album.date).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'long', year: 'numeric'
              })}
            </span>
            <span className="meta-item">
              <ImageIcon size={14} />
              {photos.length} photo{photos.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="container">

        {/* Grid */}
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
                  <div className="photo-overlay-inner">
                    <ZoomIn size={20} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state glass-panel">
            <div className="empty-icon"><ImageIcon size={32} /></div>
            <h2>No photos yet</h2>
            <p>Photos for this album haven't been uploaded yet.</p>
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
