import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

export default function Sidebar({ onVideoSelect }) {
    const { currentUser } = useAuth();
    const [history, setHistory] = useState([]);
    const [playlist, setPlaylist] = useState([]);

    useEffect(() => {
        if (!currentUser) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setHistory([]);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setPlaylist([]);
            return;
        }

        // Subscribe to History
        const historyRef = collection(db, 'users', currentUser.uid, 'history');
        const historyQuery = query(historyRef, orderBy('timestamp', 'desc'), limit(20));

        const unsubHistory = onSnapshot(historyQuery, (snapshot) => {
            const videos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setHistory(videos);
        });

        // Subscribe to Playlist
        const playlistRef = collection(db, 'users', currentUser.uid, 'playlist');
        const playlistQuery = query(playlistRef, orderBy('timestamp', 'desc'));

        const unsubPlaylist = onSnapshot(playlistQuery, (snapshot) => {
            const videos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setPlaylist(videos);
        });

        return () => {
            unsubHistory();
            unsubPlaylist();
        };
    }, [currentUser]);

    // VideoList component was here

    return (
        <aside className="sidebar">
            {!currentUser ? (
                <div style={{ padding: '20px', textAlign: 'center', opacity: 0.7 }}>
                    <p>Sign in to save history and create playlists.</p>
                </div>
            ) : (
                <>
                    <div className="list-section">
                        <h3>Library (Playlist)</h3>
                        {playlist.length === 0 ? <p>No videos in playlist.</p> : <VideoList videos={playlist} onVideoSelect={onVideoSelect} />}
                    </div>
                    <div className="list-section">
                        <h3>History</h3>
                        {history.length === 0 ? <p>No watch history.</p> : <VideoList videos={history} onVideoSelect={onVideoSelect} />}
                    </div>
                </>
            )}
        </aside>
    );
}

const VideoList = ({ videos, onVideoSelect }) => (
    <ul className="video-list">
        {videos.map((video) => (
            <li key={video.id} className="video-list-item" onClick={() => onVideoSelect(video)}>
                <img src={video.thumbnail} alt={video.title} />
                <div className="video-details">
                    <p className="video-title">{video.title}</p>
                </div>
            </li>
        ))}
    </ul>
);
