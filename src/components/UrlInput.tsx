import React, { useState } from 'react';
import '../styles/UrlInput.css';

interface UrlInputProps {
    onAddUrl: (url: string) => void;
}

export const UrlInput: React.FC<UrlInputProps> = ({ onAddUrl }) => {
    const [url, setUrl] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (url.trim()) {
            onAddUrl(url.trim());
            setUrl('');
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const text = e.dataTransfer.getData('text');
        if (text) {
            // Handle multiple URLs (separated by newlines)
            const urls = text.split('\n').filter(line => line.trim());
            urls.forEach(url => {
                if (url.includes('chzzk.naver.com')) {
                    onAddUrl(url.trim());
                }
            });
        }
    };

    return (
        <div className="url-input-container">
            <form onSubmit={handleSubmit} className="url-form">
                <div
                    className={`drop-zone ${isDragging ? 'dragging' : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    <input
                        type="text"
                        className="input url-input"
                        placeholder="치지직 VOD 또는 클립 URL을 입력하세요..."
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary add-btn">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M10 5V15M5 10H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        추가
                    </button>
                </div>
                <p className="text-secondary text-sm mt-sm">
                    💡 URL을 입력하거나, 치지직 페이지에서 드래그하여 추가할 수 있습니다
                </p>
            </form>
        </div>
    );
};
