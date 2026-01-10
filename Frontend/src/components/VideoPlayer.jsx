import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VideoPlayer = ({ src, poster }) => {
    const videoRef = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [muted, setMuted] = useState(false);
    const [volume, setVolume] = useState(1);
    const [fullscreen, setFullscreen] = useState(false);
    const [progress, setProgress] = useState(0);
    const [showControls, setShowControls] = useState(true);

    useEffect(() => {
        let timeout;
        const handleMouseMove = () => {
            setShowControls(true);
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (playing) setShowControls(false);
            }, 3000);
        };

        const element = videoRef.current?.parentElement;
        if (element) {
            element.addEventListener('mousemove', handleMouseMove);
            element.addEventListener('mouseleave', () => playing && setShowControls(false));
        }

        return () => {
            element?.removeEventListener('mousemove', handleMouseMove);
            element?.removeEventListener('mouseleave', () => { });
            clearTimeout(timeout);
        };
    }, [playing]);

    const togglePlay = () => {
        if (videoRef.current) {
            if (playing) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setPlaying(!playing);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const progress = (videoRef.current.currentTime / videoRef.current.duration) * 100;
            setProgress(progress);
        }
    };

    const handleSeek = (e) => {
        const seekTime = (e.nativeEvent.offsetX / e.target.offsetWidth) * videoRef.current.duration;
        videoRef.current.currentTime = seekTime;
    };

    const toggleMute = () => {
        setMuted(!muted);
        if (videoRef.current) videoRef.current.muted = !muted;
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            videoRef.current.parentElement.requestFullscreen();
            setFullscreen(true);
        } else {
            document.exitFullscreen();
            setFullscreen(false);
        }
    };

    return (
        <div className="relative group w-full bg-black rounded-xl overflow-hidden shadow-2xl aspect-video">
            <video
                ref={videoRef}
                src={src}
                poster={poster}
                className="w-full h-full object-contain"
                onTimeUpdate={handleTimeUpdate}
                onClick={togglePlay}
            />

            {/* Overlay Play Button (Big) */}
            {!playing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
                    <motion.button
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ scale: 1.1 }}
                        className="h-20 w-20 rounded-full bg-white/90 flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.4)] pointer-events-auto cursor-pointer"
                        onClick={togglePlay}
                    >
                        <Play className="h-8 w-8 text-black fill-current ml-1" />
                    </motion.button>
                </div>
            )}

            {/* Controls Bar */}
            <AnimatePresence>
                {showControls && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent"
                    >
                        {/* Progress Bar */}
                        <div
                            className="w-full h-1.5 bg-gray-600 rounded-full mb-4 cursor-pointer relative overflow-hidden group/progress"
                            onClick={handleSeek}
                        >
                            <div className="absolute top-0 left-0 h-full bg-white transition-all duration-100" style={{ width: `${progress}%` }} />
                            <div className="absolute top-0 left-0 h-full w-full opacity-0 group-hover/progress:opacity-20 bg-white transition-opacity" />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <button onClick={togglePlay} className="text-white hover:text-gray-300 transition-colors">
                                    {playing ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current" />}
                                </button>

                                <div className="flex items-center gap-2 group/vol">
                                    <button onClick={toggleMute} className="text-white hover:text-gray-300">
                                        {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                                    </button>
                                    <input
                                        type="range"
                                        min="0"
                                        max="1"
                                        step="0.1"
                                        value={volume}
                                        onChange={(e) => {
                                            setVolume(e.target.value);
                                            videoRef.current.volume = e.target.value;
                                            setMuted(false);
                                        }}
                                        className="w-0 overflow-hidden group-hover/vol:w-20 transition-all duration-300 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                                    />
                                </div>
                            </div>

                            <button onClick={toggleFullscreen} className="text-white hover:text-gray-300">
                                {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VideoPlayer;
