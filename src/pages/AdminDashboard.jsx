import { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { FolderPlus, Upload, Image as ImageIcon, Loader2, ShieldAlert } from 'lucide-react';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [albums, setAlbums] = useState([]);
  const [loadingAlbums, setLoadingAlbums] = useState(true);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [creatingAlbum, setCreatingAlbum] = useState(false);

  const [selectedAlbum, setSelectedAlbum] = useState('');
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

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
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Request timed out. Please ensure Cloud Firestore is enabled.")), 10000)
    );
    try {
      await Promise.race([
        addDoc(collection(db, 'albums'), {
          title, date,
          createdAt: serverTimestamp(),
          coverPhotoUrl: ''
        }),
        timeout
      ]);
      setTitle(''); setDate('');
      alert('Album created successfully!');
    } catch (error) {
      console.error("Error creating album", error);
      alert("Error creating album: " + error.message);
    } finally {
      setCreatingAlbum(false);
    }
  };

  const handleUploadPhotos = async (e) => {
    e.preventDefault();
    if (!selectedAlbum || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fileRef = ref(storage, `albums/${selectedAlbum}/${Date.now()}_${file.name}`);
        await uploadBytes(fileRef, file);
        const url = await getDownloadURL(fileRef);
        await addDoc(collection(db, 'photos'), {
          albumId: selectedAlbum,
          url,
          uploadedAt: serverTimestamp()
        });
      }
      setFiles([]);
      alert('Photos uploaded successfully!');
    } catch (error) {
      console.error("Error uploading photos", error);
      alert("Error uploading photos: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="admin-page page-container animate-reveal">

      {/* Aurora glow */}
      <div className="admin-aurora" />

      <div className="container">
        {/* Header */}
        <div className="admin-page-header">
          <div className="admin-badge">
            <ShieldAlert size={13} />
            Admin Panel
          </div>
          <h1 className="admin-title">
            Admin Dashboard
          </h1>

        </div>

        <div className="admin-grid">

          {/* ── Create Album ── */}
          <div className="glass-panel admin-card admin-card-blue">
            <div className="admin-card-header">
              <div className="admin-card-icon icon-blue">
                <FolderPlus size={24} />
              </div>
              <div className="admin-card-header-text">
                <h2>Create Album</h2>
                <p>Add a new event album to the archive</p>
              </div>
            </div>
            <form onSubmit={handleCreateAlbum} className="admin-form">
              <div className="form-group">
                <label htmlFor="album-title">Album Title</label>
                <input
                  id="album-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g., Hackathon Spring 2025"
                />
              </div>
              <div className="form-group">
                <label htmlFor="album-date">Event Date</label>
                <input
                  id="album-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn-primary"
                id="btn-create-album"
                disabled={creatingAlbum}
              >
                {creatingAlbum
                  ? <><Loader2 className="animate-spin" size={16} /> Creating…</>
                  : <><FolderPlus size={16} /> Create Album</>}
              </button>
            </form>
          </div>

          {/* ── Upload Photos ── */}
          <div className="glass-panel admin-card admin-card-green">
            <div className="admin-card-header">
              <div className="admin-card-icon icon-green">
                <Upload size={24} />
              </div>
              <div className="admin-card-header-text">
                <h2>Upload Photos</h2>
                <p>Add photos to an existing album</p>
              </div>
            </div>
            <form onSubmit={handleUploadPhotos} className="admin-form">
              <div className="form-group">
                <label htmlFor="select-album">Select Album</label>
                <select
                  id="select-album"
                  value={selectedAlbum}
                  onChange={(e) => setSelectedAlbum(e.target.value)}
                  required
                >
                  <option value="">— Choose an album —</option>
                  {albums.map(album => (
                    <option key={album.id} value={album.id}>{album.title}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="photo-files">Select Photos</label>
                <input
                  id="photo-files"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setFiles(Array.from(e.target.files))}
                  required
                />
              </div>
              {files.length > 0 && (
                <div className="files-selected">
                  <ImageIcon size={13} />
                  {files.length} file{files.length !== 1 ? 's' : ''} selected
                </div>
              )}
              <button
                type="submit"
                className="btn-primary"
                id="btn-upload-photos"
                disabled={uploading || !selectedAlbum || files.length === 0}
              >
                {uploading
                  ? <><Loader2 className="animate-spin" size={16} /> Uploading…</>
                  : <><Upload size={16} /> Upload Photos</>}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
