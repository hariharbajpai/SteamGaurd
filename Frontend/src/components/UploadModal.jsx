import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UploadCloud, FileVideo, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from './ui';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import CONFIG from '../config';

const UploadModal = ({ isOpen, onClose, onUploadComplete }) => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const { user } = useAuth();

    const onDrop = useCallback((acceptedFiles) => {
        const selected = acceptedFiles[0];
        if (selected) {
            if (!selected.type.startsWith('video/')) {
                setError('Please upload a valid video file');
                return;
            }
            setFile(selected);
            setError('');
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        maxFiles: 1,
        accept: { 'video/*': [] }
    });


    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setError('');
        setProgress(0);

        const formData = new FormData();
        formData.append('video', file);
        formData.append('title', file.name.replace(/\.[^/.]+$/, ""));

        try {
            // Get token manually if needed, or rely on AuthContext interceptor (but need axios instance)
            // We'll quick-create instance or import from AuthContext if we exported it
            const token = localStorage.getItem('token');


            await axios.post(`${CONFIG.API_URL}/api/videos/upload`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setProgress(percentCompleted);
                }
            });

            setSuccess(true);
            setTimeout(() => {
                onUploadComplete && onUploadComplete();
                handleClose();
            }, 2000);

        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleClose = () => {
        setFile(null);
        setUploading(false);
        setProgress(0);
        setError('');
        setSuccess(false);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="w-full max-w-lg bg-[var(--color-dark-surface)] border border-[var(--color-glass-border)] rounded-2xl overflow-hidden shadow-2xl relative"
                    >
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-white">Upload Video</h2>
                                <button onClick={handleClose} className="text-gray-400 hover:text-white transition-colors">
                                    <X className="h-6 w-6" />
                                </button>
                            </div>

                            {!file ? (
                                <div
                                    {...getRootProps()}
                                    className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${isDragActive
                                        ? 'border-[var(--color-neon-blue)] bg-[var(--color-neon-blue)]/5'
                                        : 'border-gray-700 hover:border-gray-600 hover:bg-gray-800/50'
                                        }`}
                                >
                                    <input {...getInputProps()} />
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="h-16 w-16 rounded-full bg-gray-800 flex items-center justify-center">
                                            <UploadCloud className="h-8 w-8 text-[var(--color-neon-blue)]" />
                                        </div>
                                        <div>
                                            <p className="text-lg font-medium text-white">Click to upload or drag & drop</p>
                                            <p className="text-sm text-gray-500 mt-1">MP4, MOV, or AVI (Max 500MB)</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-800/50 border border-gray-700">
                                        <div className="h-12 w-12 rounded-lg bg-[var(--color-neon-blue)]/10 flex items-center justify-center">
                                            <FileVideo className="h-6 w-6 text-[var(--color-neon-blue)]" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-white truncate">{file.name}</p>
                                            <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                        </div>
                                        {!uploading && !success && (
                                            <button onClick={() => setFile(null)} className="text-sm text-red-400 hover:underline">Change</button>
                                        )}
                                    </div>

                                    {uploading && (
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs text-gray-400">
                                                <span>Uploading...</span>
                                                <span>{progress}%</span>
                                            </div>
                                            <div className="h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                                                <motion.div
                                                    className="h-full bg-[var(--color-neon-blue)]"
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${progress}%` }}
                                                    transition={{ duration: 0.2 }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {success && (
                                        <div className="flex items-center gap-2 text-green-400 bg-green-500/10 p-3 rounded-lg">
                                            <CheckCircle className="h-5 w-5" />
                                            <span>Upload completed successfully!</span>
                                        </div>
                                    )}

                                    {error && (
                                        <div className="flex items-center gap-2 text-red-400 bg-red-500/10 p-3 rounded-lg">
                                            <AlertTriangle className="h-5 w-5" />
                                            <span>{error}</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="mt-8 flex justify-end gap-3">
                                {!uploading && !success && (
                                    <>
                                        <Button variant="ghost" onClick={handleClose}>Cancel</Button>
                                        <Button onClick={handleUpload} disabled={!file}>Start Upload</Button>
                                    </>
                                )}
                                {success && (
                                    <Button onClick={handleClose}>Done</Button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default UploadModal;
