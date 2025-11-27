import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';
const WS_URL = 'ws://localhost:3001';

export interface DownloadProgress {
    downloadId: string;
    status: 'fetching_segments' | 'downloading' | 'merging' | 'completed' | 'paused' | 'cancelled' | 'error';
    progress: number;
    downloadedSegments?: number;
    totalSegments?: number;
    outputPath?: string;
    error?: string;
}

export type ProgressCallback = (progress: DownloadProgress) => void;

class DownloadManager {
    private ws: WebSocket | null = null;
    private callbacks: Map<string, ProgressCallback> = new Map();
    private reconnectTimer: number | null = null;

    constructor() {
        this.connect();
    }

    private connect() {
        try {
            this.ws = new WebSocket(WS_URL);

            this.ws.onopen = () => {
                console.log('WebSocket connected');
                if (this.reconnectTimer) {
                    clearTimeout(this.reconnectTimer);
                    this.reconnectTimer = null;
                }
            };

            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'progress' && data.downloadId) {
                        const callback = this.callbacks.get(data.downloadId);
                        if (callback) {
                            callback(data);
                        }
                    }
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };

            this.ws.onclose = () => {
                console.log('WebSocket disconnected, reconnecting...');
                this.reconnectTimer = window.setTimeout(() => {
                    this.connect();
                }, 3000);
            };

            this.ws.onerror = (error) => {
                console.error('WebSocket error:', error);
            };
        } catch (error) {
            console.error('Failed to connect WebSocket:', error);
        }
    }

    async startDownload(
        videoId: string,
        url: string,
        quality: string,
        title: string,
        cookies?: string,
        onProgress?: ProgressCallback
    ): Promise<string> {
        const response = await axios.post(`${API_BASE}/download/start`, {
            videoId,
            url,
            quality,
            title,
            cookies,
        });

        const downloadId = response.data.downloadId;

        if (onProgress) {
            this.callbacks.set(downloadId, onProgress);
        }

        return downloadId;
    }

    async pauseDownload(downloadId: string): Promise<void> {
        await axios.post(`${API_BASE}/download/pause`, { downloadId });
    }

    async resumeDownload(downloadId: string): Promise<void> {
        await axios.post(`${API_BASE}/download/resume`, { downloadId });
    }

    async cancelDownload(downloadId: string): Promise<void> {
        await axios.post(`${API_BASE}/download/cancel`, { downloadId });
        this.callbacks.delete(downloadId);
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
    }
}

export const downloadManager = new DownloadManager();
