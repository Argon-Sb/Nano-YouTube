import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export default function VideoPlayer({ video }) {
    const { currentUser } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleAddToPlaylist = async () => {
        if (!currentUser) {
            alert("Please sign in to add to playlist.");
            return;
        }
        if (!video) return;

        setLoading(true);
        try {
            await setDoc(doc(db, 'users', currentUser.uid, 'playlist', video.id), {
                ...video,
                timestamp: serverTimestamp()
            });
            alert("Added to playlist!");
        } catch (error) {
            console.error("Error adding to playlist: ", error);
            alert("Failed to add to playlist.");
        }
        setLoading(false);
    };

    if (!video) {
        return (
            <div className="video-section">
                <div className="empty-state">
                    <p>Search for a video to start watching</p>
                </div>
            </div>
        );
    }

    return (
        <div className="video-section">
            <div className="video-wrapper">
                <iframe
                    src={`https://www.youtube.com/embed/${video.id}?autoplay=1`}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                ></iframe>
            </div>
            <div className="video-info">
                <h3>{video.title}</h3>
                <button className="add-playlist-btn" onClick={handleAddToPlaylist} disabled={loading}>
                    {loading ? "Adding..." : "+ Add to Playlist"}
                </button>
            </div>
        </div>
    );
}
