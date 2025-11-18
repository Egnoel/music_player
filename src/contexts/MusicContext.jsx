import { createContext, useContext, useEffect, useState } from 'react';

const MusicContext = createContext();

const songs = [
  {
    id: 1,
    title: 'Im with you',
    artist: 'Avril Lavigne',
    duration: '3:42',
    url: '/songs/avril-lavigne-professional-rockstar_i-m-with-you.mp3',
  },
  {
    id: 2,
    title: 'My Happy Ending',
    artist: 'Avril Lavigne',
    duration: '3:57',
    url: '/songs/My Happy Ending.mp3',
  },
  {
    id: 3,
    title: 'Ma Tnsani (Yalla Habibi)',
    artist: 'Vanco',
    duration: '3:40',
    url: '/songs/SpotiDownloader.com - Ma Tnsani (Yalla Habibi) - Vanco.mp3',
  },
  {
    id: 4,
    title: 'Heathens',
    artist: 'Twenty One Pilots',
    duration: '3:43',
    url: '/songs/twenty_one_pilots_heathens_from_suicide_squad_the_album_official_video_mp3_77109.mp3',
  },
];

export const MusicProvider = ({ children }) => {
  const [allSongs, setAllSongs] = useState(songs);
  const [currentSong, setCurrentSong] = useState(allSongs[0]);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [playlists, setPlaylists] = useState([]);

  useEffect(() => {
    const storedPlaylists = localStorage.getItem('playlists');
    if (storedPlaylists) {
      const playlists = JSON.parse(storedPlaylists);
      setPlaylists(playlists);
    }
  }, []);

  useEffect(() => {
    if (playlists.length > 0) {
      localStorage.setItem('playlists', JSON.stringify(playlists));
    } else {
      localStorage.removeItem('playlists');
    }
  }, [playlists]);

  const handlePlaySong = (song, index) => {
    setCurrentSong(song);
    setCurrentSongIndex(index);
    setIsPlaying(false);
  };

  const formatTime = (time) => {
    if (isNaN(time) || time === undefined) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const nextSong = () => {
    setCurrentSongIndex((prevIndex) => {
      const nextIndex = (prevIndex + 1) % allSongs.length;
      setCurrentSong(allSongs[nextIndex]);
      return nextIndex;
    });
    setIsPlaying(false);
  };

  const prevSong = () => {
    setCurrentSongIndex((prevIndex) => {
      const prevIndexAltered =
        prevIndex === 0 ? allSongs.length - 1 : prevIndex - 1;
      setCurrentSong(allSongs[prevIndexAltered]);
      return prevIndexAltered;
    });
    setIsPlaying(false);
  };

  const play = () => setIsPlaying(true);
  const pause = () => setIsPlaying(false);

  const createPlaylist = (name) => {
    const newPlaylist = {
      id: Date.now(),
      name,
      songs: [],
    };
    setPlaylists((prevPlaylists) => [...prevPlaylists, newPlaylist]);
  };

  const addSongToPlaylist = (playlistId, song) => {
    setPlaylists((prevPlaylists) =>
      prevPlaylists.map((playlist) =>
        playlist.id === playlistId
          ? { ...playlist, songs: [...playlist.songs, song] }
          : playlist
      )
    );
  };

  const deletePlaylist = (playlistId) => {
    setPlaylists((prevPlaylists) =>
      prevPlaylists.filter((playlist) => playlist.id !== playlistId)
    );
  };

  return (
    <MusicContext.Provider
      value={{
        allSongs,
        currentSong,
        setCurrentSong,
        currentSongIndex,
        handlePlaySong,
        currentTime,
        setCurrentTime,
        formatTime,
        duration,
        setDuration,
        nextSong,
        prevSong,
        isPlaying,
        play,
        pause,
        volume,
        setVolume,
        playlists,
        createPlaylist,
        addSongToPlaylist,
        deletePlaylist,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
};

export const useMusic = () => {
  const contextValue = useContext(MusicContext);
  if (!contextValue) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return contextValue;
};
