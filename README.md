# GDGoC Photo Album & Gallery Site

A modern, responsive, and high-performance photo album and gallery application built for GDGoC. The application features a dynamic masonry-style gallery, lightbox view, dark/light theme switching, and an administrator panel for album and image management.

## 🚀 Features

- **Responsive Gallery**: Masonry grid layout with lazy loading for optimized performance.
- **Interactive Lightbox**: Full-screen photo slider with keyboard navigation and zoom/download capabilities.
- **Admin Dashboard**: Secure management interface to create albums, edit album metadata, and upload photos.
- **Cloudinary Integration**: Dynamic asset optimization, format conversion, and secure client-side uploads using the Cloudinary Upload Widget.
- **Firebase Backend**: Real-time Firestore database for album metadata and Google Sign-in authentication.
- **Theme Support**: Fluent transitions between Light and Dark modes.

---

## 🛠️ Tech Stack

- **Frontend Framework**: React 19 + Vite
- **Styling**: Vanilla CSS (Custom properties, CSS grid, and flexbox)
- **Database & Auth**: Google Firebase (Firestore & Firebase Auth)
- **Asset Management**: Cloudinary
- **Icons**: Lucide React

---

## ⚙️ Project Setup

### 1. Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 2. Environment Variables

The project requires Firebase and Cloudinary credentials to operate. 

1. Copy the template environment file:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in your actual credentials:
   ```env
   # Firebase Configuration
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
   VITE_FIREBASE_DATABASE_URL=your_database_url_here
   VITE_FIREBASE_PROJECT_ID=your_project_id_here
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
   VITE_FIREBASE_APP_ID=your_app_id_here
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id_here

   # Cloudinary Configuration
   VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name_here
   VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset_here
   ```

### 3. Installation

Install dependencies locally:
```bash
npm install
```

### 4. Development Server

Start the local development server:
```bash
npm run dev
```

### 5. Production Build

Build the project for production:
```bash
npm run build
```
This command compiles and outputs the production bundle to the `/dist` directory.

---

## 🔒 Security & Git Best Practices

Sensitive API keys and local configuration directories are ignored by Git. Refer to the `.gitignore` for the rules applied to environment variables (`.env`), Firebase caches (`.firebase/`), and debug logs. Always write templates to `.env.example` before sharing environment specifications.
