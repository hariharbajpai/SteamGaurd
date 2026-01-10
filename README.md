# StreamGuard 🛡️

**Live Demo:** [https://steamgaurd-frontend1.onrender.com](https://steamgaurd-frontend1.onrender.com)  
**Backend API:** `https://steamgaurd-1.onrender.com`

StreamGuard is a robust full-stack video hosting application that integrates **Google Gemini AI** for automated content sensitivity analysis. It features real-time processing updates, secure Cloudinary storage, and a premium "Netflix-style" UI.

![StreamGuard Banner](https://images.unsplash.com/photo-1626544827763-d516dce335ca?q=80&w=1200&auto=format&fit=crop)

## ✨ Key Features

### 🧠 AI-Powered Analysis
- **Automated Content Moderation**: Every upload is analyzed by **Google Gemini 2.0 Flash**.
- **Sensitivity Detection**: Detects potentially unsafe content (violence, nudity, copyright) and flags videos automatically.
- **Detailed JSON Reports**: The backend parses raw AI output into structured status reports.

### 🎥 Video Management
- **Cloudinary Integration**: Secure, scalable video storage and optimizing delivery.
- **Smart Thumbnails**: Auto-generated thumbnails for every video.
- **Secure Uploads**: Drag-and-drop interface with progress tracking.

### ⚡ Real-Time Experience
- **Live Status Updates**: Uses **Socket.io** to push analysis status (Processing -> Safe/Flagged) to the client instantly without refreshing.
- **Adaptive Streaming**: Leverages Cloudinary's global CDN for buffer-free playback.

### 🎨 User Interface
- **Modern Aesthetic**: Dark-mode first design with glassmorphism effects.
- **Responsive**: Fully optimized for mobile, tablet, and desktop.
- **Interactive**: Smooth Framer Motion animations.

---

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite, Tailwind CSS, Framer Motion, Axios |
| **Backend** | Node.js, Express.js, Socket.io |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **AI Engine** | Google Gemini (Generative AI SDK) |
| **Storage** | Cloudinary (Multer Storage) |
| **Deployment** | Render (Web Service + Static Site) |

---

## 🚀 Getting Started (Local Development)

### Prerequisites
- Node.js (v18+)
- MongoDB URI
- Cloudinary Account
- Google Gemini API Key

### 1. Clone the Repository
```bash
git clone https://github.com/hariharbajpai/SteamGaurd.git
cd StreamGuard
```

### 2. Backend Setup
```bash
cd Backend
npm install

# Create .env file with the following:
# PORT=5000
# MONGO_URI=your_mongodb_connection_string
# JWT_SECRET=your_jwt_secret
# CLOUDINARY_CLOUD_NAME=your_cloud_name
# CLOUDINARY_API_KEY=your_api_key
# CLOUDINARY_API_SECRET=your_api_secret
# GEMINI_API_KEY=your_gemini_key

npm run dev
```

### 3. Frontend Setup
```bash
cd Frontend
npm install

# Create .env file:
# VITE_API_URL=http://localhost:5000

npm run dev
```
Access the app at `http://localhost:5173`.

---

## 📚 Architecture Overview

The application follows a clean **MVC (Model-View-Controller)** pattern on the backend and a **Component-Based** architecture on the frontend.

### Backend Structure
- `controllers/`: Logic for video and auth operations.
- `models/`: Mongoose schemas (User, Video).
- `services/`: Dedicated AI (`analysisService`) and Socket (`socketService`) logic.
- `routes/`: API endpoint definitions.

### Frontend Structure
- `context/`: Global state (AuthContext).
- `components/`: Reusable UI elements (VideoCard, UploadModal).
- `pages/`: Route, Dashboard, Watch, Login.
- `config.js`: Centralized configuration for API URLs.

---

## 🔒 Security Measures
- **JWT Authentication**: Stateless session management.
- **Bcrypt Hashing**: Secure password storage.
- **Sanitized Inputs**: Protection against path traversal and injection.
- **Environment Variables**: Sensitive keys never exposed in client code.

---

## 🤝 Application Workflow
1.  **User Uploads**: Video file sent to Backend -> Cloudinary.
2.  **Record Created**: Database entry created with "PROCESSING" status.
3.  **Async Analysis**: 
    - Video downloaded to temp server storage.
    - Uploaded to Gemini File API.
    - Gemini generates verdict (SAFE/FLAGGED).
4.  **Update**: Database updated, Socket.io notifies Frontend.
5.  **Result**: User sees updated status instantly.
