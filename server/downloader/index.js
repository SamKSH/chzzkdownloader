import path from 'path';
import fs from 'fs';
import os from 'os';
import { spawn } from 'child_process';
import { wss } from '../index.js';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Store active downloads
const activeDownloads = new Map();

// Generate unique download ID
function generateDownloadId() {
    return `dl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Broadcast progress to all connected WebSocket clients
function broadcastProgress(downloadId, progress) {
    wss.clients.forEach(client => {
        if (client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify({
                type: 'progress',
                downloadId,
                ...progress,
            }));
        }
    });
}

// Start download
export async function startDownload({ videoId, url, quality, title, cookies }) {
    const downloadId = generateDownloadId();

    // Create download directory
    const downloadDir = path.join(os.homedir(), 'Downloads', 'ChzzkDownloads');
    if (!fs.existsSync(downloadDir)) {
        fs.mkdirSync(downloadDir, { recursive: true });
    }

    const sanitizedTitle = title.replace(/[^a-z0-9가-힣]/gi, '_');
    // We don't add extension here, yt-dlp will add .mp4 automatically
    const outputPath = path.join(downloadDir, `${sanitizedTitle}_${videoId}`);

    // Store download info
    const downloadInfo = {
        id: downloadId,
        videoId,
        title,
        status: 'starting',
        progress: 0,
        paused: false,
        cancelled: false,
        process: null
    };

    activeDownloads.set(downloadId, downloadInfo);

    // Path to Python script
    const pythonScript = path.join(__dirname, '../python/download.py');

    // Determine python command based on OS
    const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';

    // Spawn Python process
    const pythonProcess = spawn(pythonCommand, [
        pythonScript,
        url,
        outputPath,
        ...(cookies ? ['--cookies', cookies] : [])
    ]);

    downloadInfo.process = pythonProcess;

    pythonProcess.stdout.on('data', (data) => {
        const lines = data.toString().split('\n');
        for (const line of lines) {
            if (!line.trim()) continue;
            try {
                const progressData = JSON.parse(line);

                // Update local state
                if (progressData.status === 'downloading') {
                    downloadInfo.status = 'downloading';
                    downloadInfo.progress = progressData.progress;
                } else if (progressData.status === 'completed') {
                    downloadInfo.status = 'completed';
                    downloadInfo.outputPath = progressData.outputPath;
                } else if (progressData.status === 'error') {
                    downloadInfo.status = 'error';
                    downloadInfo.error = progressData.error;
                }

                // Broadcast to client
                broadcastProgress(downloadId, progressData);

            } catch (e) {
                // Ignore non-JSON output
                console.log('Python output:', line);
            }
        }
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error('Python stderr:', data.toString());
    });

    pythonProcess.on('close', (code) => {
        console.log(`Python process exited with code ${code}`);
        if (code !== 0 && downloadInfo.status !== 'cancelled' && downloadInfo.status !== 'error') {
            downloadInfo.status = 'error';
            broadcastProgress(downloadId, {
                status: 'error',
                error: 'Download process failed unexpectedly'
            });
        }
    });

    return downloadId;
}

// Pause download (Not supported in this version yet)
export async function pauseDownload(downloadId) {
    // yt-dlp doesn't support pause/resume easily via CLI
    // We might implement this later by killing and restarting with resume
    console.warn('Pause not supported in Python mode yet');
}

// Resume download
export async function resumeDownload(downloadId) {
    console.warn('Resume not supported in Python mode yet');
}

// Cancel download
export async function cancelDownload(downloadId) {
    const download = activeDownloads.get(downloadId);
    if (!download) {
        throw new Error('Download not found');
    }

    download.cancelled = true;
    download.status = 'cancelled';

    if (download.process) {
        download.process.kill(); // Kill the Python process
    }

    broadcastProgress(downloadId, { status: 'cancelled' });

    // Remove from active downloads after a delay
    setTimeout(() => {
        activeDownloads.delete(downloadId);
    }, 5000);
}
