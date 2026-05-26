import { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { FolderPlus, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [albums, setAlbums] = useState([]);
  const [loadingAlbums, setLoadingAlbums] = useState(true);

  // New Album State
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [creatingAlbum, setCreatingAlbum] = useState(false);

  const [selectedAlbum, setSelectedAlbum] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [updatingAlbum, setUpdatingAlbum] = useState(false);

  useEffect(() => {
    if (selectedAlbum) {
      const album = albums.find(a => a.id === selectedAlbum);
      if (album) {
        setEditTitle(album.title);
        setEditDate(album.date || '');
        setEditEndDate(album.endDate || '');
      }
    } else {
      setEditTitle('');
      setEditDate('');
      setEditEndDate('');
    }
  }, [selectedAlbum, albums]);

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
          title, date, endDate: endDate || date,
          createdAt: serverTimestamp(),
          coverPhotoUrl: ''
        }),
        timeout
      ]);
      setTitle(''); setDate(''); setEndDate('');
      alert('Album created successfully!');
    } catch (error) {
      console.error("Error creating album", error);
      alert("Error creating album: " + error.message);
    } finally {
      setCreatingAlbum(false);
    }
  };

  const handleUpdateAlbum = async (e) => {
    e.preventDefault();
    if (!editTitle || !editDate || !selectedAlbum) return;
    setUpdatingAlbum(true);
    
    try {
      await updateDoc(doc(db, 'albums', selectedAlbum), {
        title: editTitle,
        date: editDate,
        endDate: editEndDate || editDate
      });
      alert('Album updated successfully!');
    } catch (error) {
      console.error("Error updating album", error);
      alert("Error updating album: " + error.message);
    } finally {
      setUpdatingAlbum(false);
    }
  };

  const openCloudinaryCoverWidget = (e) => {
    e.preventDefault();
    if (!selectedAlbum) {
      alert("Te rog să selectezi un album mai întâi!");
      return;
    }

    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
        uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
        folder: `gdogoc-photos/${selectedAlbum}/cover`,
        multiple: false,
        clientAllowedFormats: ['image'],
      },
      async (error, result) => {
        if (!error && result && result.event === "success") {
          try {
            await updateDoc(doc(db, 'albums', selectedAlbum), {
              coverPhotoUrl: result.info.secure_url
            });
            alert("Coperta a fost actualizată cu succes!");
          } catch (dbError) {
            console.error("Eroare la actualizarea copertei:", dbError);
            alert("Eroare la actualizarea copertei.");
          }
        }
      }
    );

    widget.open();
  };

  const openCloudinaryWidget = (e) => {
    e.preventDefault();
    if (!selectedAlbum) {
      alert("Te rog să selectezi un album mai întâi!");
      return;
    }

    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
        uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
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
    <div className="admin-page page-container animate-reveal">

      {/* Aurora glow */}
      <div className="admin-aurora" />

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
              <label>Start Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" disabled={creatingAlbum}>
              {creatingAlbum ? <Loader2 className="animate-spin" size={18} /> : 'Create Album'}
            </button>
          </form>
        </div>

        {/* Manage Selected Album Form */}
        <div className="glass-panel admin-card">
          <div className="admin-card-header">
            <h2>Manage Selected Album</h2>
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

            {selectedAlbum && (
              <form onSubmit={handleUpdateAlbum}>
                <div className="form-group">
                  <label>Edit Title</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Edit Start Date</label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Edit End Date</label>
                  <input
                    type="date"
                    value={editEndDate}
                    onChange={(e) => setEditEndDate(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary" disabled={updatingAlbum}>
                  {updatingAlbum ? <Loader2 className="animate-spin" size={18} /> : 'Save Details'}
                </button>
              </form>
            )}

            {selectedAlbum && (
              <hr style={{ margin: '1.5rem 0', borderColor: 'var(--border-subtle)' }} />
            )}

            <div style={{ display: 'flex', gap: '1rem', marginTop: selectedAlbum ? '0' : '1rem' }}>
              <button
                onClick={openCloudinaryCoverWidget}
                className="btn-primary"
                disabled={!selectedAlbum}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <ImageIcon size={18} />
                Upload Cover
              </button>
              
              <button
                onClick={openCloudinaryWidget}
                className="btn-primary"
                disabled={!selectedAlbum}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Upload size={18} />
                Upload Photos
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}