import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import VideoPlayer from './components/VideoPlayer';
import Sidebar from './components/Sidebar';
import { useAuth } from './contexts/AuthContext';
import { db } from './firebase';
import { serverTimestamp, doc, setDoc } from 'firebase/firestore';

function App() {
  const [theme, setTheme] = useState('light');
  const [currentVideo, setCurrentVideo] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const { currentUser } = useAuth();

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);


  const handleSearch = async (query) => {
    try {
      if (!import.meta.env.VITE_YOUTUBE_API_KEY) {
        console.warn("YouTube API Key is missing!");
        // Mock data for demonstration if no key
        return;
      }

      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=20&q=${query}&type=video&key=${import.meta.env.VITE_YOUTUBE_API_KEY}`
      );
      const data = await response.json();

      if (data.items) {
        const videos = data.items.map(item => ({
          id: item.id.videoId,
          title: item.snippet.title,
          thumbnail: item.snippet.thumbnails.medium.url,
          description: item.snippet.description,
          channelTitle: item.snippet.channelTitle
        }));
        setSearchResults(videos);
        setCurrentVideo(null); // Show results
      }
    } catch (error) {
      console.error("Error searching videos:", error);
    }
  };

  const handleVideoSelect = async (video) => {
    setCurrentVideo(video);

    // Add to History if logged in
    if (currentUser) {
      try {
        // We use setDoc with reference to save unique video ID or addDoc for log?
        // Prompt: "save its metadata to a users/{userId}/history collection"
        // Usually history implies a log (addDoc), but maybe we want unique entries updated (setDoc).
        // I'll use addDoc to preserve watch order or setDoc with timestamp.
        // Let's use setDoc to avoid duplicates, with timestamp update.
        await setDoc(doc(db, 'users', currentUser.uid, 'history', video.id), {
          ...video,
          timestamp: serverTimestamp()
        });
      } catch (error) {
        console.error("Error saving history:", error);
      }
    }
  };

  return (
    <div className="app" data-theme={theme}>
      <Header onSearch={handleSearch} theme={theme} toggleTheme={toggleTheme} />

      <div className="main-content">
        <main className="video-section">
          {currentVideo ? (
            <VideoPlayer video={currentVideo} />
          ) : (
            <div className="search-results">
              {searchResults.length > 0 ? (
                <>
                  <h2 style={{ marginBottom: '20px' }}>Search Results</h2>
                  <div className="results-grid">
                    {searchResults.map(video => (
                      <div key={video.id} className="result-item" onClick={() => handleVideoSelect(video)}>
                        <img src={video.thumbnail} alt={video.title} />
                        <div className="result-info">
                          <h3>{video.title}</h3>
                          <p>{video.channelTitle}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="empty-state">
                  <p>Search for videos</p>
                </div>
              )}
            </div>
          )}
        </main>

        <Sidebar onVideoSelect={handleVideoSelect} />
      </div>
    </div>
  );
}

export default App;
