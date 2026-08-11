# Image Sharing & Sync Application
A responsive Image Sharing & Sync web application built using React and TypeScript. The application provides a clean interface for user authentication, image uploading, image preview, validation, gallery management, pagination, and image deletion.
This project was developed as part of a technical evaluation for an Image Sharing & Sync Application.
## 🚀 Features
- User Registration
- User Login
- Image Upload
- Image Preview Before Upload
- Add Image Title
- Add Image Description
- Image Type Validation
- Image Size Validation
- Responsive Image Gallery
- Display Image Title
- Display Uploader Information
- Display Upload Time
- Delete Own Uploaded Images
- Loading State
- Error State
- Empty Gallery State
- Pagination
- Responsive and User-Friendly UI
- Real-Time Update Architecture / Socket Event Simulation
## 🛠️ Technologies Used
### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
### Development Tools
- Node.js
- npm
- Git
- GitHub
- Visual Studio Code
## 📂 Project Structure

```text
Image-Sharing-Sync-App/
│
├── src/
│   ├── components/
│   │   ├── AuthPage.tsx
│   │   ├── GalleryPage.tsx
│   │   ├── ImageCard.tsx
│   │   └── UploadModal.tsx
│   │
│   ├── hooks/
│   │   └── useGallery.ts
│   │
│   ├── services/
│   │   ├── api.ts
│   │   └── socket.ts
│   │
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   ├── mockData.ts
│   └── types.ts
│
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── screenshots/
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── .gitignore
└── README.md
