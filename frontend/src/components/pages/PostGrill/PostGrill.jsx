import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './PostGrill.css';
import bgImg from '../../../assets/utensils.png'; 
import attachIcon from '../../../assets/agrafa.png';

const PostGrill = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) navigate('/login');
  }, [navigate]);

  const handleFileSelect = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
      e.preventDefault();
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      if (!selectedFile) {
          alert("Te rog alege o poză!");
          return;
      }

      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('image', selectedFile);

      try {
          const response = await fetch('http://localhost:5000/api/grills', {
              method: 'POST',
              headers: { 'Authorization': `Bearer ${token}` },
              body: formData
          });

          if (response.ok) {
              navigate('/profile'); 
          } else {
              alert("Eroare la postare.");
          }
      } catch (error) {
          console.error(error);
      }
  };

  return (
    <div className="post-page" style={{ backgroundImage: `url(${bgImg})` }}>
      
      <div className="post-card">
          <h2 className="post-title">Add a new Grill</h2>
          
          <form onSubmit={handleSubmit} className="post-form">
              
              {/* Titlu - Fara Label deasupra */}
              <div className="form-group">
                  <input 
                      type="text" 
                      placeholder="Grill Name" /* Textul apare inauntru */
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                  />
              </div>

              {/* Descriere - Fara Label deasupra */}
              <div className="form-group">
                  <input 
                      type="text" 
                      placeholder="Description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                  />
              </div>

              {/* Upload Buton Modificat */}
              <div className="upload-section">
                  <input 
                      type="file" 
                      id="fileInput" 
                      className="hidden-input" 
                      onChange={handleFileSelect}
                      accept="image/*"
                  />
                  <button 
                      type="button" 
                      className="btn-upload" 
                      onClick={() => document.getElementById('fileInput').click()}
                  >
                      {/* Imaginea Agrafei */}
                      <img src={attachIcon} alt="Attach" className="icon-paperclip" />
                      Upload photo
                  </button>
                  {selectedFile && <span className="file-name">{selectedFile.name}</span>}
              </div>

              <button type="submit" className="btn-submit-post">Post this grill!</button>
          </form>
      </div>
    </div>
  );
};

export default PostGrill;