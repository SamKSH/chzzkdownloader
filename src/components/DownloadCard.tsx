import { useState } from 'react';
import type { VideoMetadata, Resolution } from '../services/chzzkApi';
import type { DownloadProgress } from '../services/downloadManager';
import '../styles/DownloadCard.css';

interface DownloadCardProps {
    metadata: VideoMetadata;
    progress?: DownloadProgress;
    onDownload: (quality: string) => void;
    onPause: () => void;
    onResume: () => void;
    onCancel: () => void;
}

export const DownloadCard: React.FC<DownloadCardProps> = ({
    metadata,
    progress,
    onDownload,
    onPause,
    onResume,
    onCancel,
}) => {
    const [selectedQuality, setSelectedQuality] = useState(
        metadata.resolutions[0]?.quality || ''
    );

    const formatDuration = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const getStatusBadge = () => {
        if (!progress) return null;

        const statusMap: Record<string, { label: string; className: string }> = {
            fetching_segments: { label: '세그먼트 가져오는 중...', className: 'badge-warning' },
            downloading: { label: '다운로드 중', className: 'badge-warning' },
            merging: { label: '병합 중...', className: 'badge-warning' },
            completed: { label: '완료', className: 'badge-success' },
            paused: { label: '일시정지', className: 'badge-warning' },
            cancelled: { label: '취소됨', className: 'badge-error' },
            error: { label: '오류', className: 'badge-error' },
        };

        const status = statusMap[progress.status] || { label: progress.status, className: 'badge-warning' };
        return <span className={`badge ${status.className}`}>{status.label}</span>;
    };

    const isDownloading = progress && ['fetching_segments', 'downloading', 'merging'].includes(progress.status);
    const isPaused = progress?.status === 'paused';
    const isCompleted = progress?.status === 'completed';

    return (
        <div className="download-card glass-card fade-in">
            <div className="card-thumbnail">
                <img src={metadata.thumbnail} alt={metadata.title} />
                <div className="card-type-badge">
                    {metadata.type === 'vod' ? '📹 VOD' : '✂️ 클립'}
                </div>
            </div>

            <div className="card-content">
                <div className="card-header">
                    <h3 className="card-title">{metadata.title}</h3>
                    {getStatusBadge()}
                </div>

                <div className="card-meta">
                    <span className="text-secondary text-sm">
                        👤 {metadata.channelName}
                    </span>
                    <span className="text-secondary text-sm">
                        ⏱️ {formatDuration(metadata.duration)}
                    </span>
                    <span className="text-secondary text-sm">
                        📅 {new Date(metadata.publishDate).toLocaleDateString('ko-KR')}
                    </span>
                </div>

                {!progress && (
                    <div className="quality-selector">
                        <label className="text-sm font-bold">해상도 선택:</label>
                        <div className="quality-buttons">
                            {metadata.resolutions.map((res: Resolution) => (
                                <button
                                    key={res.quality}
                                    className={`btn btn-secondary quality-btn ${selectedQuality === res.quality ? 'active' : ''
                                        }`}
                                    onClick={() => setSelectedQuality(res.quality)}
                                >
                                    {res.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {progress && (
                    <div className="download-progress">
                        <div className="progress-info">
                            <span className="text-sm">
                                {progress.downloadedSegments || 0} / {progress.totalSegments || 0} 세그먼트
                            </span>
                            <span className="text-sm font-bold">{progress.progress}%</span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${progress.progress}%` }}
                            />
                        </div>
                        {progress.error && (
                            <p className="text-sm" style={{ color: 'var(--error)' }}>
                                ❌ {progress.error}
                            </p>
                        )}
                        {progress.outputPath && (
                            <p className="text-sm" style={{ color: 'var(--success)' }}>
                                ✅ 저장 위치: {progress.outputPath}
                            </p>
                        )}
                    </div>
                )}

                <div className="card-actions">
                    {!progress && (
                        <button
                            className="btn btn-primary"
                            onClick={() => onDownload(selectedQuality)}
                        >
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M10 3V13M10 13L6 9M10 13L14 9M3 17H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            다운로드 시작
                        </button>
                    )}

                    {isDownloading && (
                        <>
                            <button className="btn btn-secondary" onClick={onPause}>
                                ⏸️ 일시정지
                            </button>
                            <button className="btn btn-danger" onClick={onCancel}>
                                ❌ 취소
                            </button>
                        </>
                    )}

                    {isPaused && (
                        <>
                            <button className="btn btn-primary" onClick={onResume}>
                                ▶️ 재개
                            </button>
                            <button className="btn btn-danger" onClick={onCancel}>
                                ❌ 취소
                            </button>
                        </>
                    )}

                    {isCompleted && (
                        <button className="btn btn-secondary" onClick={onCancel}>
                            🗑️ 제거
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
