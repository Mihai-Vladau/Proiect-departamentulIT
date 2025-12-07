// src/pages/Profile/Profile.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';
import bgImg from '../../../assets/utensils.png';
import miciIcon from '../../../assets/mic.png';

const getToken = () =>
  localStorage.getItem('token') || sessionStorage.getItem('token');

const Profile = () => {
  const [profileData, setProfileData] = useState(null);
  const [myGrills, setMyGrills] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // --- STARI MODAL ---
  const [viewGrill, setViewGrill] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ title: '', description: '' });

  const closeViewModal = () => {
    setViewGrill(null);
    setIsEditing(false);
  };

  // --- COLOR LOGIC FOR MICI ---
  const getMiciStyle = (count) => {
    const n = Number(count) || 0;

    if (n === 0) return { backgroundColor: '#ffc0cb', color: '#333' };
    if (n < 5) return { backgroundColor: '#e68a96', color: 'white' };
    if (n < 10) return { backgroundColor: '#a85040', color: 'white' };
    return { backgroundColor: '#631e13', color: 'white' };
  };

  // FETCH PROFILE + USER GRILLS
  useEffect(() => {
    const fetchProfile = async () => {
      const token = getToken();
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const response = await fetch('http://localhost:5000/api/user/profile', {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const data = await response.json();
          setProfileData(data.user);
          setMyGrills(data.grills || []);
        } else {
          localStorage.removeItem('token');
          sessionStorage.removeItem('token');
          navigate('/login');
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // GIVE MICI (LIKE)
  const handleGiveMici = async () => {
    const token = getToken();
    if (!token) return navigate('/login');

    try {
      const response = await fetch(
        `http://localhost:5000/api/grills/${viewGrill._id}/mici`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const updatedGrill = await response.json();
        setMyGrills((prev) =>
          prev.map((g) => (g._id === updatedGrill._id ? updatedGrill : g))
        );
        setViewGrill(updatedGrill);
      } else {
        const err = await response.json();
        alert(err.message);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // DELETE GRILL
  const handleRemove = async () => {
    if (!window.confirm('Sigur vrei să ștergi acest grătar?')) return;

    const token = getToken();
    if (!token) return navigate('/login');

    try {
      const response = await fetch(
        `http://localhost:5000/api/grills/${viewGrill._id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        setMyGrills((prev) => prev.filter((g) => g._id !== viewGrill._id));
        closeViewModal();
      } else {
        alert('Eroare la ștergere.');
      }
    } catch (error) {
      console.error(error);
    }
  };

  // EDIT START
  const handleEdit = () => {
    setEditData({
      title: viewGrill.title,
      description: viewGrill.description,
    });
    setIsEditing(true);
  };

  // SAVE EDIT
  const handleSaveEdit = async () => {
    const token = getToken();
    if (!token) return navigate('/login');

    try {
      const response = await fetch(
        `http://localhost:5000/api/grills/${viewGrill._id}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(editData),
        }
      );

      if (response.ok) {
        const updatedGrill = await response.json();
        setMyGrills((prev) =>
          prev.map((g) => (g._id === updatedGrill._id ? updatedGrill : g))
        );
        setViewGrill(updatedGrill);
        setIsEditing(false);
      } else {
        alert('Eroare la actualizare.');
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading)
    return <div className="loading-screen">Se încarcă profilul...</div>;

  return (
    <div className="profile-page" style={{ backgroundImage: `url(${bgImg})` }}>
      {/* MODAL VIEW */}
      {viewGrill && (
        <div className="modal-overlay" onClick={closeViewModal}>
          <div
            className="view-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close-btn" onClick={closeViewModal}>
              ×
            </button>

            <div className="view-modal-layout">
              <div className="view-left">
                <img
                  src={viewGrill.image}
                  alt="Grill"
                  onError={(e) =>
                    (e.target.src =
                      'https://via.placeholder.com/300x200?text=No+Image')
                  }
                />
              </div>

              <div className="view-right">
                {isEditing ? (
                  <input
                    type="text"
                    className="edit-input-title"
                    value={editData.title}
                    onChange={(e) =>
                      setEditData({ ...editData, title: e.target.value })
                    }
                  />
                ) : (
                  <h2 className="view-title">{viewGrill.title}</h2>
                )}

                <p className="view-pimp">
                  Pimp: <strong>{profileData?.fullName}</strong>
                </p>

                <div
                  className="mici-counter-btn"
                  onClick={handleGiveMici}
                  style={getMiciStyle(viewGrill.mici)}
                >
                  <img
                    src={miciIcon}
                    alt="Mici"
                    className="mici-img-custom"
                  />
                  <span className="mici-count-text">
                    {viewGrill.mici || 0} Mici
                  </span>
                </div>

                <div className="view-actions">
                  {isEditing ? (
                    <>
                      <button
                        className="btn-cancel-edit"
                        onClick={() => setIsEditing(false)}
                      >
                        Cancel
                      </button>
                      <button
                        className="btn-save-edit"
                        onClick={handleSaveEdit}
                      >
                        Save Changes
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn-edit-post"
                        onClick={handleEdit}
                      >
                        Edit post
                      </button>
                      <button
                        className="btn-remove-post"
                        onClick={handleRemove}
                      >
                        Remove post
                      </button>
                    </>
                  )}
                </div>

                <div className="view-description-box">
                  {isEditing ? (
                    <textarea
                      className="edit-textarea"
                      rows="5"
                      value={editData.description}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          description: e.target.value,
                        })
                      }
                    />
                  ) : (
                    viewGrill.description || 'No description provided.'
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAGE CONTENT */}
      <div className="profile-content-wrapper">
        <div className="profile-top-section">
          <div className="user-info-card">
            <div className="info-group">
              <label>Name: </label>
              <span className="info-value">{profileData?.fullName}</span>
            </div>
            <div className="info-group">
              <label>E-mail: </label>
              <span className="info-value">{profileData?.email}</span>
            </div>
            <div className="info-group">
              <label>Telephone: </label>
              <span className="info-value">
                {profileData?.phone || '07xx xxx xxx'}
              </span>
            </div>
          </div>

          <div className="action-area">
            <button
              className="btn-post-grill"
              onClick={() => navigate('/post-grill')}
            >
              Post a grill
            </button>
          </div>
        </div>

        <div className="my-grills-container">
          <h2 className="section-title">My grills</h2>

          <div className="grills-grid">
            {myGrills.length > 0 ? (
              myGrills.map((grill) => (
                <div key={grill._id} className="grill-card">
                  <div className="grill-card-header">
                    Pimp: {profileData?.fullName}
                  </div>

                  <div className="grill-image-container">
                    <img src={grill.image} alt="Grill" />
                  </div>

                  <div
                    className="grill-card-footer clickable-footer"
                    onClick={() => setViewGrill(grill)}
                  >
                    <div className="card-stats-row">
                      <span className="pimp-name-bold">
                        Pimp: {profileData?.fullName}
                      </span>

                      <span
                        className="mici-badge-small"
                        style={getMiciStyle(grill.mici || 0)}
                      >
                        <img
                          src={miciIcon}
                          alt="mic"
                          className="mic-icon-mini"
                        />
                        {grill.mici || 0}
                      </span>
                    </div>

                    <p className="grill-description text-truncate">
                      {grill.description || 'No description provided.'}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ textAlign: 'center', width: '100%' }}>
                You haven't posted any grills yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
