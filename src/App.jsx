import { useEffect, useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

function App() {
  const [images, setImages] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [backendDisconnected, setBackendDisconnected] = useState(false);

  const fetchImages = async () => {
    try {
      setError("");
      const response = await fetch(`${API_BASE_URL}/api/images`);
      if (!response.ok) {
        throw new Error("Failed to fetch images.");
      }
      const data = await response.json();
      setBackendDisconnected(false);
      setImages(data);
    } catch (err) {
      setBackendDisconnected(true);
      setError(err.message || "Something went wrong.");
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setError("Please choose an image before uploading.");
      return;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      setError("");
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/images`, {
        method: "POST",
        body: formData
      });
      if (!response.ok) {
        throw new Error("Upload failed.");
      }
      setBackendDisconnected(false);
      setSelectedFile(null);
      await fetchImages();
    } catch (err) {
      setBackendDisconnected(true);
      setError(err.message || "Unable to upload image.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page">
      <main className="container">
        <section className="hero">
          <h1>Image Gallery</h1>
          <p>Upload images and view them instantly in a clean grid layout.</p>
        </section>

        {backendDisconnected && (
          <section className="alert" role="alert">
            Backend is not connected. Please start backend/PostgreSQL and try
            again.
          </section>
        )}

        <section className="upload-card">
          <form onSubmit={handleUpload} className="upload-form">
            <label htmlFor="image-input" className="upload-label">
              Select image
            </label>
            <input
              id="image-input"
              type="file"
              accept="image/*"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            />
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Uploading..." : "Upload Image"}
            </button>
          </form>
          {error && <p className="error">{error}</p>}
        </section>

        <section className="gallery">
          {images.length === 0 ? (
            <p className="empty">No images uploaded yet.</p>
          ) : (
            <div className="grid">
              {images.map((image) => (
                <article className="card" key={image.id}>
                  <img src={image.file_url} alt={image.original_name} />
                  <p>{image.original_name}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
