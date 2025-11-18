import React, { useState } from 'react';
import { useMusic } from '../contexts/MusicContext';

export const Playlist = () => {
  const {
    playlists,
    createPlaylist,
    allSongs,
    addSongToPlaylist,
    currentSongIndex,
    handlePlaySong,
    deletePlaylist,
  } = useMusic();
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const filteredSongs = allSongs.filter((song) => {
    const matches =
      song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchQuery.toLowerCase());
    const isAlreadyInPlaylist = selectedPlaylist?.songs.some(
      (s) => s.id === song.id
    );
    return matches && !isAlreadyInPlaylist;
  });

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim() !== '') {
      createPlaylist(newPlaylistName.trim());
      setNewPlaylistName('');
    }
  };

  const handleAddSong = (song) => {
    if (selectedPlaylist) {
      addSongToPlaylist(selectedPlaylist.id, song);
      setSearchQuery('');
      setShowDropdown(false);
    }
  };
  const handlePlayFromPlaylist = (song, playlistId, indexInPlaylist) => {
    const songIndexInAllSongs = allSongs.findIndex((s) => s.id === song.id);
    handlePlaySong(song, songIndexInAllSongs);
  };

  const deletePlaylistConfirmation = (playlist) => {
    window.confirm(`Are you sure you want to delete this playlist? ${playlist.name}`) &&
    deletePlaylist(playlist.id);
  };

  return (
    <div className="playlists">
      <h2>Playlists</h2>
      <div className="create-playlist">
        <h3>Create Playlist</h3>
        <div className="playlist-form">
          <input
            type="text"
            placeholder="Playlist Name..."
            className="playlist-input"
            value={newPlaylistName}
            onChange={(e) => setNewPlaylistName(e.target.value)}
          />
          <button className="create-btn" onClick={handleCreatePlaylist}>
            Create
          </button>
        </div>
      </div>
      <div className="playlists-list">
        {playlists.length === 0 ? (
          <p className="empty-message">No playlists created yet.</p>
        ) : (
          playlists.map((playlist, key) => (
            <div key={key} className="playlist-item">
              <div className="playlist-header">
                <h3>{playlist.name}</h3>
                <div className="playlist-actions">
                  <button className="delete-playlist-btn" onClick={()=>deletePlaylistConfirmation(playlist)}>Delete</button>
                </div>
              </div>
              <div className="add-song-section">
                <div className="search-container">
                  <input
                    type="text"
                    className="song-search-input"
                    placeholder="Search songs to add..."
                    value={
                      selectedPlaylist?.id === playlist.id ? searchQuery : ''
                    }
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSelectedPlaylist(playlist);
                      setShowDropdown(e.target.value.length > 0);
                    }}
                    onFocus={(e) => {
                      setSelectedPlaylist(playlist);
                      setShowDropdown(e.target.value.length > 0);
                    }}
                  />
                  {showDropdown && selectedPlaylist?.id === playlist.id && (
                    <div className="song-dropdown">
                      {filteredSongs.length === 0 ? (
                        <div className="dropdown-item no-results">
                          No songs found.
                        </div>
                      ) : (
                        filteredSongs.slice(0, 5).map((song, index) => (
                          <div
                            key={index}
                            className="dropdown-item"
                            onClick={() => handleAddSong(song)}
                          >
                            <span className="song-artist">{song.title}</span>
                            <span className="song-title">{song.artist}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="playlist-songs">
                {playlist.songs.length === 0 ? (
                  <p className="empty-playlist">No songs in this playlist.</p>
                ) : (
                  playlist.songs.map((song, index) => (
                    <div
                      key={index}
                      className={`playlist-song ${
                        currentSongIndex ===
                        allSongs.findIndex((s) => s.id === song.id)
                          ? 'active'
                          : ''
                      }`}
                      onClick={() =>
                        handlePlayFromPlaylist(song, playlist.id, index)
                      }
                    >
                      <div className="song-info">
                        <span className="song-artist">{song.title}</span>
                        <span className="song-title">{song.artist}</span>
                      </div>
                      <span className="song-duration">{song.duration}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
