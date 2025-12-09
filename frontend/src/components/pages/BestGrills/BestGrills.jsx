import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './BestGrills.css';

import miciIcon from '../../../assets/mic.png';
import searchIcon from '../../../assets/search.png';

const BestGrills = () => {
  const [allGrills, setAllGrills] = useState([]);
  const [bestGrills, setBestGrills] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedGrill, setSelectedGrill] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ title: '', description: '' });

  const navigate = useNavigate();

  const getStoredToken = () => {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  };

  const getStoredUser = () => {
    const localUser = localStorage.getItem('user');
    const sessionUser = sessionStorage.getItem('user');
    
    if (localUser) return JSON.parse(localUser);
    if (sessionUser) return JSON.parse(sessionUser);
    return null;
  };

  const currentUser = getStoredUser();
  const currentUserId = currentUser?.id;

  const isOwner = (grill) => {
    if (!currentUserId || !grill || !grill.owner) return false;

    if (typeof grill.owner === 'string') {
      return grill.owner === currentUserId;
    }
    if (typeof grill.owner === 'object' && grill.owner._id) {
      return grill.owner._id === currentUserId;
    }
    return false;
  };

  const getMiciStyle = (count) => {
    const n = Number(count) || 0;

    if (n === 0) return { backgroundColor: '#ffc0cb', color: '#333' };
    if (n < 3)  return { backgroundColor: '#f195ab', color: 'white' };
    if (n < 7)  return { backgroundColor: '#c66558', color: 'white' };
    if (n < 12) return { backgroundColor: '#8b2e18', color: 'white' };
    return { backgroundColor: '#631e13', color: 'white' };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allRes, bestRes] = await Promise.all([
          fetch('http://localhost:5000/api/grills'),
          fetch('http://localhost:5000/api/grills/best'),
        ]);

        const allData = await allRes.json();
        const bestData = await bestRes.json();

        if (!allRes.ok) throw new Error(allData.message || 'Eroare la incarcare gratare.');
        if (!bestRes.ok) throw new Error(bestData.message || 'Eroare la incarcare best grills.');

        setAllGrills(allData);
        setBestGrills(bestData.slice(0, 3));
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleToggleMici = async (grill) => {
    const token = getStoredToken();
    if (!token) {
      navigate('/login');
      return;
    }

    if (isOwner(grill)) {
      alert('Nu poti sa-ti dai singur mici!');
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/grills/${grill._id}/mici`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const updated = await res.json();
      if (!res.ok) throw new Error(updated.message || 'Eroare mici.');

      setAllGrills((prev) => prev.map((g) => (g._id === updated._id ? updated : g)));
      setBestGrills((prev) => prev.map((g) => (g._id === updated._id ? updated : g)));
      setSelectedGrill((prev) => (prev && prev._id === updated._id ? updated : prev));
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const openModal = (grill) => {
    setSelectedGrill(grill);
    setIsEditing(false);
    setEditData({
      title: grill.title || '',
      description: grill.description || '',
    });
  };

  const closeModal = () => {
    setSelectedGrill(null);
    setIsEditing(false);
  };

  const handleSaveEdit = async () => {
    if (!selectedGrill) return;
    const token = getStoredToken();
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/grills/${selectedGrill._id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editData),
      });

      const updated = await res.json();
      if (!res.ok) throw new Error(updated.message || 'Eroare actualizare.');

      setAllGrills((prev) => prev.map((g) => (g._id === updated._id ? updated : g)));
      setBestGrills((prev) => prev.map((g) => (g._id === updated._id ? updated : g)));
      setSelectedGrill(updated);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const handleRemovePost = async () => {
    if (!selectedGrill) return;
    if (!window.confirm('Sigur stergi acest gratar?')) return;

    const token = getStoredToken();
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/grills/${selectedGrill._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Eroare stergere.');

      setAllGrills((prev) => prev.filter((g) => g._id !== selectedGrill._id));
      setBestGrills((prev) => prev.filter((g) => g._id !== selectedGrill._id));
      closeModal();
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const filteredAllGrills = allGrills.filter((g) =>
    (g.title || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Se incarca...</div>;
  if (error) return <div style={{ textAlign: 'center', padding: '50px', color: 'red' }}>{error}</div>;

  const renderCard = (grill) => {
    const pimpName =
      typeof grill.owner === 'object' && grill.owner?.fullName
        ? grill.owner.fullName
        : isOwner(grill) && currentUser
        ? currentUser.fullName
        : 'Unknown pimp';

    return (
      <div key={grill._id} className="grill-card">
        <div className="grill-card-header">Pimp: {pimpName}</div>

        <div className="grill-image-container">
          <img
            src={grill.image}
            alt="Grill"
            onError={(e) => (e.target.src = 'https://via.placeholder.com/300x200?text=No+Image')}
          />
        </div>

        <div className="grill-card-footer">
          <div className="card-top-row">
            <span className="grill-name">{grill.title || 'Nume gratar'}</span>

            <button
              type="button"
              className="mici-badge-btn"
              style={getMiciStyle(grill.mici)}
              onClick={() => handleToggleMici(grill)}
            >
              <img src={miciIcon} alt="Mici" className="mic-icon-mini" />
              <span>{Number(grill.mici) || 0}</span>
            </button>
          </div>

          <p
            className="grill-description clickable-description"
            onClick={() => openModal(grill)}
            title="Click pentru detalii"
          >
            {grill.description || 'No description provided.'}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="bestgrills-page">

      {selectedGrill && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="view-modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={closeModal}>×</button>

            <div className="view-modal-layout">
              <div className="view-left">
                <img
                  src={selectedGrill.image}
                  alt="Grill"
                  onError={(e) => (e.target.src = 'https://via.placeholder.com/300x200?text=No+Image')}
                />
              </div>

              <div className="view-right">
                {isEditing ? (
                  <input
                    type="text"
                    className="edit-input-title"
                    value={editData.title}
                    onChange={(e) => setEditData((p) => ({ ...p, title: e.target.value }))}
                  />
                ) : (
                  <h2 className="view-title">{selectedGrill.title || 'Nume gratar'}</h2>
                )}

                <p className="view-pimp">
                  Pimp:{' '}
                  <strong>
                    {typeof selectedGrill.owner === 'object' && selectedGrill.owner?.fullName
                      ? selectedGrill.owner.fullName
                      : isOwner(selectedGrill) && currentUser
                      ? currentUser.fullName
                      : 'Unknown pimp'}
                  </strong>
                </p>

                <div
                  className="mici-counter-btn"
                  style={getMiciStyle(selectedGrill.mici)}
                  onClick={() => handleToggleMici(selectedGrill)}
                >
                  <img src={miciIcon} alt="Mici" className="mici-img-custom" />
                  <span className="mici-count-text">{Number(selectedGrill.mici) || 0} Mici</span>
                </div>

                {isOwner(selectedGrill) && (
                  <div className="view-actions">
                    {isEditing ? (
                      <>
                        <button className="btn-cancel-edit" onClick={() => setIsEditing(false)}>
                          Cancel
                        </button>
                        <button className="btn-save-edit" onClick={handleSaveEdit}>
                          Save changes
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="btn-edit-post" onClick={() => setIsEditing(true)}>
                          Edit post
                        </button>
                        <button className="btn-remove-post" onClick={handleRemovePost}>
                          Remove post
                        </button>
                      </>
                    )}
                  </div>
                )}

                <div className="view-description-box">
                  {isEditing ? (
                    <textarea
                      className="edit-textarea"
                      rows="6"
                      value={editData.description}
                      onChange={(e) => setEditData((p) => ({ ...p, description: e.target.value }))}
                    />
                  ) : (
                    selectedGrill.description || 'No description provided.'
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="search-wrapper">
        <input
          type="text"
          placeholder="Search grill name"
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <img src={searchIcon} alt="Search" className="search-icon-img" />
      </div>

      <div className="bestgrills-layout">
        <section className="grills-section">
          <h2 className="section-title">Grills for pimps</h2>
          <div className="grills-grid">
            {filteredAllGrills.length > 0 ? filteredAllGrills.map(renderCard) : (
              <p className="empty-text">Nu exista rezultate.</p>
            )}
          </div>
        </section>

        <section className="grills-section best-section">
          <h2 className="section-title">THE BEST GRILLS</h2>
          <div className="grills-grid">
            {bestGrills.length > 0 ? bestGrills.map(renderCard) : (
              <p className="empty-text">Nu exista best grills.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default BestGrills;