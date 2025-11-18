import React, { useEffect, useRef, useState } from 'react';
import { useMusic } from '../contexts/MusicContext';

export const MusicPlayer = () => {
  const audioRef = useRef(null);
  const [audioSrc, setAudioSrc] = useState('');
  const {
    currentSong,
    formatTime,
    currentTime,
    setCurrentTime,
    duration,
    setDuration,
    nextSong,
    prevSong,
    isPlaying,
    play,
    pause,
    volume,
    setVolume,
  } = useMusic();

  const handleTimeChange = (e) => {
    const audio = audioRef.current;
    if (!audio) return;
    const newTime = e.target.value;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
  };

  // Carregar áudio como Blob URL para evitar interceptação do IDM
  useEffect(() => {
    const loadAudioBlob = async () => {
      try {
        const response = await fetch(currentSong.url, {
          method: 'GET',
          headers: {
            Range: 'bytes=0-',
          },
        });
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        setAudioSrc(blobUrl);

        // Cleanup do blob URL anterior
        return () => {
          if (blobUrl) URL.revokeObjectURL(blobUrl);
        };
      } catch (error) {
        console.error('Erro ao carregar áudio:', error);
        setAudioSrc(currentSong.url); // Fallback para URL original
      }
    };

    loadAudioBlob();
  }, [currentSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch((error) => {
        console.error('Error playing audio:', error);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };
    const handleEnded = () => {
      nextSong();
    };
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('canplay', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('canplay', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [setDuration, setCurrentTime, currentSong, nextSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.load();
    setCurrentTime(0);
    setDuration(0);
  }, [setDuration, setCurrentTime, currentSong]);

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="music-player">
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="none"
        controlsList="nodownload"
        onContextMenu={(e) => e.preventDefault()}
        style={{ display: 'none' }}
      />
      <div className="track-info">
        <h3 className="track-title">
          {currentSong ? currentSong.title : 'No song selected'}
        </h3>
        <p className="track-artist">{currentSong ? currentSong.artist : ''}</p>
      </div>
      <div className="progress-container">
        <span className="time">
          {currentSong ? formatTime(currentTime) : '0:00'}
        </span>
        <input
          type="range"
          className="progress-bar"
          min={0}
          max={duration || 0}
          step={'0.1'}
          value={currentTime || 0}
          onChange={handleTimeChange}
          style={{ '--progress': `${progressPercentage}%` }}
        />
        <span className="time">
          {currentSong ? formatTime(duration) : '0:00'}
        </span>
      </div>
      <div className="controls">
        <button className="control-btn" onClick={prevSong}>
          ⏮
        </button>
        <button
          className="control-btn play-btn"
          onClick={() => (isPlaying ? pause() : play())}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        <button className="control-btn" onClick={nextSong}>
          ⏭
        </button>
      </div>
      <div className="volume-container">
        <span className="volume-icon">🔊</span>
        <input
          type="range"
          className="volume-bar"
          min={0}
          max={1}
          step={0.1}
          value={volume}
          onChange={handleVolumeChange}
        />
      </div>
    </div>
  );
};
