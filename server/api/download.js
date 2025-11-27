import express from 'express';
import { startDownload, pauseDownload, resumeDownload, cancelDownload } from '../downloader/index.js';

const router = express.Router();

// Start a new download
router.post('/start', async (req, res) => {
    try {
        const { videoId, url, quality, title, cookies } = req.body;

        if (!videoId || !url || !quality) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const downloadId = await startDownload({
            videoId,
            url,
            quality,
            title,
            cookies,
        });

        res.json({ downloadId, status: 'started' });

    } catch (error) {
        console.error('Error starting download:', error.message);
        res.status(500).json({ error: 'Failed to start download', details: error.message });
    }
});

// Pause a download
router.post('/pause', async (req, res) => {
    try {
        const { downloadId } = req.body;

        if (!downloadId) {
            return res.status(400).json({ error: 'downloadId is required' });
        }

        await pauseDownload(downloadId);
        res.json({ status: 'paused' });

    } catch (error) {
        console.error('Error pausing download:', error.message);
        res.status(500).json({ error: 'Failed to pause download', details: error.message });
    }
});

// Resume a download
router.post('/resume', async (req, res) => {
    try {
        const { downloadId } = req.body;

        if (!downloadId) {
            return res.status(400).json({ error: 'downloadId is required' });
        }

        await resumeDownload(downloadId);
        res.json({ status: 'resumed' });

    } catch (error) {
        console.error('Error resuming download:', error.message);
        res.status(500).json({ error: 'Failed to resume download', details: error.message });
    }
});

// Cancel a download
router.post('/cancel', async (req, res) => {
    try {
        const { downloadId } = req.body;

        if (!downloadId) {
            return res.status(400).json({ error: 'downloadId is required' });
        }

        await cancelDownload(downloadId);
        res.json({ status: 'cancelled' });

    } catch (error) {
        console.error('Error cancelling download:', error.message);
        res.status(500).json({ error: 'Failed to cancel download', details: error.message });
    }
});

export default router;
