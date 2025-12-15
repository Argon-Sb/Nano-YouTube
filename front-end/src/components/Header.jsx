import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FaMoon, FaSun, FaGoogle, FaUserCircle, FaSearch } from 'react-icons/fa';

export default function Header({ onSearch, theme, toggleTheme }) {
    const [query, setQuery] = useState('');
    const { currentUser, login, logout } = useAuth();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query);
        }
    };

    return (
        <header className="header">
            <a href="/" className="logo">
                <span style={{ color: 'var(--accent-color)' }}>Nano</span>
                <span>YouTube</span>
            </a>

            <form className="search-bar" onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Search..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <button type="submit" aria-label="Search">
                    <FaSearch />
                </button>
            </form>

            <div className="header-actions">
                <button className="theme-toggle" onClick={toggleTheme} title="Toggle Dark/Light Mode">
                    {theme === 'light' ? <FaMoon /> : <FaSun />}
                </button>

                {currentUser ? (
                    <div className="user-profile">
                        {currentUser.photoURL ? (
                            <img src={currentUser.photoURL} alt="Profile" className="user-avatar" />
                        ) : (
                            <FaUserCircle size={32} />
                        )}
                        <button className="logout-btn" onClick={logout}>Logout</button>
                    </div>
                ) : (
                    <button className="login-btn" onClick={login}>
                        <FaGoogle style={{ marginRight: '5px' }} /> Sign In
                    </button>
                )}
            </div>
        </header>
    );
}
