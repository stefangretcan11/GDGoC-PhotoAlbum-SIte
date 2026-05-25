import { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { FolderPlus, Upload, Loader2 } from 'lucide-react';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [albums, setAlbums] = useState([]);
  const [loadingAlbums, setLoadingAlbums] = useState(true);

  // New Album State
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [creatingAlbum, setCreatingAlbum] = useState(false);

  // Upload Photos State
  const [selectedAlbum, setSelectedAlbum] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'albums'), orderBy('date', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAlbums(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoadingAlbums(false);
    }, (error) => {
      console.error("Error fetching albums", error);
      setLoadingAlbums(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (!title || !date) return;
    setCreatingAlbum(true);

    // Timeout wrapper to detect hanging if Firestore is not enabled
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Request timed out. Please ensure Cloud Firestore is enabled in your Firebase Console.")), 10000)
    );

    try {
      await Promise.race([
        addDoc(collection(db, 'albums'), {
          title,
          date,
          createdAt: serverTimestamp(),
          coverPhotoUrl: ''
        }),
        timeout
      ]);
      setTitle('');
      setDate('');
      alert('Album created successfully!');
    } catch (error) {
      console.error("Error creating album", error);
      alert("Error creating album: " + error.message);
    } finally {
      setCreatingAlbum(false);
    }
  };

  const openCloudinaryWidget = (e) => {
    e.preventDefault();
    if (!selectedAlbum) {
      alert("Te rog să selectezi un album mai întâi!");
      return;
    }

    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName: 'davsne8jk',
        uploadPreset: 'gdgoc_preset',
        folder: `gdogoc-photos/${selectedAlbum}`,
        multiple: true,
        clientAllowedFormats: ['image'], // Doar imagini
      },
      async (error, result) => {
        if (!error && result && result.event === "success") {
          try {
            const downloadUrl = result.info.secure_url;
            const publicId = result.info.public_id;

            await addDoc(collection(db, 'photos'), {
              albumId: selectedAlbum,
              url: downloadUrl,
              publicId: publicId,
              uploadedAt: serverTimestamp()
            });
          } catch (dbError) {
            console.error("Eroare la salvarea în Firestore:", dbError);
          }
        }
      }
    );

    widget.open();
  };

  return (
    <div className="container admin-container">
      <h1 className="admin-title">Admin <span className="text-gradient">Dashboard</span></h1>

      <div className="admin-grid">
        {/* Create Album Form */}
        <div className="glass-panel admin-card">
          <div className="admin-card-header">
            <FolderPlus className="text-gradient" size={24} />
            <h2>Create New Album</h2>
          </div>
          <form onSubmit={handleCreateAlbum} className="admin-form">
            <div className="form-group">
              <label>Album Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g., Hackathon 2024"
              />
            </div>
            <div className="form-group">
              <label>Event Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={creatingAlbum}>
              {creatingAlbum ? <Loader2 className="animate-spin" size={18} /> : 'Create Album'}
            </button>
          </form>
        </div>

        {/* Upload Photo Form */}
        <div className="glass-panel admin-card">
          <div className="admin-card-header">
            <Upload className="text-gradient" size={24} />
            <h2>Upload Event Photo</h2>
          </div>
          <div className="admin-form">
            <div className="form-group">
              <label>Select Album</label>
              <select
                value={selectedAlbum}
                onChange={(e) => setSelectedAlbum(e.target.value)}
                required
              >
                <option value="">-- Choose an Album --</option>
                {albums.map(album => (
                  <option key={album.id} value={album.id}>{album.title}</option>
                ))}
              </select>
            </div>

            <button
              onClick={openCloudinaryWidget}
              className="btn-primary"
              disabled={!selectedAlbum}
              style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Upload size={18} />
              Open Upload Widget
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}