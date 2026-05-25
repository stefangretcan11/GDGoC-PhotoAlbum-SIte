import { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { FolderPlus, Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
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
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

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

  const handleUploadPhotos = async (e) => {
    e.preventDefault();
    if (!selectedAlbum || files.length === 0) return;
    setUploading(true);
    let uploadedCount = 0;

    try {
      for (const file of files) {
        const fileRef = ref(storage, `albums/${selectedAlbum}/${Date.now()}_${file.name}`);
        
        // Use standard uploadBytes for simpler photo uploads.
        // This avoids chunking and event listeners which are often intercepted by browser extensions.
        await uploadBytes(fileRef, file);
        const url = await getDownloadURL(fileRef);
        
        await addDoc(collection(db, 'photos'), {
          albumId: selectedAlbum,
          url,
          uploadedAt: serverTimestamp()
        });
        
        uploadedCount++;
      }
      setFiles([]);
      setUploadProgress(0);
      alert('Photos uploaded successfully!');
    } catch (error) {
      console.error("Error uploading photos", error);
      alert("Error uploading photos: " + error.message);
    } finally {
      setUploading(false);
    }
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

        {/* Upload Photos Form */}
        <div className="glass-panel admin-card">
          <div className="admin-card-header">
            <Upload className="text-gradient" size={24} />
            <h2>Upload Photos</h2>
          </div>
          <form onSubmit={handleUploadPhotos} className="admin-form">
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
            <div className="form-group">
              <label>Select Photos</label>
              <input 
                type="file" 
                multiple 
                accept="image/*"
                onChange={(e) => setFiles(Array.from(e.target.files))}
                required 
              />
            </div>
            {files.length > 0 && (
              <p className="text-secondary mb-3">
                <ImageIcon size={14} className="inline-icon" /> {files.length} file(s) selected
              </p>
            )}
            <button type="submit" className="btn-primary" disabled={uploading || !selectedAlbum || files.length === 0}>
              {uploading ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> 
                  Uploading...
                </>
              ) : 'Upload Photos'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
