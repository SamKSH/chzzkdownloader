import express from 'express';
import axios from 'axios';

const router = express.Router();

// Parse Chzzk URL to extract video ID
function parseChzzkUrl(url) {
    // VOD URL: https://chzzk.naver.com/video/[videoNo]
    // Clip URL: https://chzzk.naver.com/clips/[clipNo]
    const vodMatch = url.match(/chzzk\.naver\.com\/video\/(\d+)/);
    const clipMatch = url.match(/chzzk\.naver\.com\/clips\/([a-zA-Z0-9]+)/);

    if (vodMatch) {
        return { type: 'vod', id: vodMatch[1] };
    } else if (clipMatch) {
        return { type: 'clip', id: clipMatch[1] };
    }
    return null;
}

// Fetch VOD metadata
router.post('/vod', async (req, res) => {
    try {
        const { url, cookies } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }

        const parsed = parseChzzkUrl(url);
        if (!parsed || parsed.type !== 'vod') {
            return res.status(400).json({ error: 'Invalid VOD URL' });
        }

        // Fetch metadata from Chzzk API v3
        const headers = {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        };

        if (cookies) {
            headers['Cookie'] = cookies;
        }

        console.log(`Fetching VOD metadata for video ${parsed.id}...`);
        const response = await axios.get(
            `https://api.chzzk.naver.com/service/v3/videos/${parsed.id}`,
            { headers }
        );

        const data = response.data;

        if (!data.content) {
            return res.status(404).json({ error: 'Video not found' });
        }

        const video = data.content;

        // Extract available resolutions from liveRewindPlaybackJson
        const resolutions = [];

        try {
            if (video.liveRewindPlaybackJson) {
                console.log('Parsing liveRewindPlaybackJson...');
                const playbackData = JSON.parse(video.liveRewindPlaybackJson);

                if (playbackData.media && playbackData.media.length > 0) {
                    const media = playbackData.media[0];

                    if (media.encodingTrack && Array.isArray(media.encodingTrack)) {
                        console.log(`Found ${media.encodingTrack.length} encoding tracks`);

                        // Use the master playlist URL for all resolutions
                        // The downloader will parse the master playlist and select the appropriate quality
                        const masterPlaylistUrl = media.path;

                        media.encodingTrack.forEach(track => {
                            resolutions.push({
                                quality: track.encodingTrackId,
                                label: `${track.videoHeight}p`,
                                url: masterPlaylistUrl, // Use master playlist for all
                                width: track.videoWidth,
                                height: track.videoHeight,
                                bitrate: track.videoBitRate,
                            });
                        });

                        // Sort by height (descending)
                        resolutions.sort((a, b) => b.height - a.height);
                    }
                }
            }
        } catch (parseError) {
            console.error('Error parsing liveRewindPlaybackJson:', parseError.message);
        }

        console.log(`Final resolutions array (${resolutions.length} items):`, resolutions.map(r => r.label));

        res.json({
            id: video.videoNo,
            type: 'vod',
            title: video.videoTitle,
            thumbnail: video.thumbnailImageUrl,
            duration: video.duration,
            channelName: video.channel?.channelName || 'Unknown',
            publishDate: video.publishDate,
            resolutions,
            url,
        });

    } catch (error) {
        console.error('Error fetching VOD metadata:', error.message);
        console.error('Error stack:', error.stack);
        res.status(500).json({
            error: 'Failed to fetch video metadata',
            details: error.message
        });
    }
});

// Fetch Clip metadata
router.post('/clip', async (req, res) => {
    try {
        const { url, cookies } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }

        const parsed = parseChzzkUrl(url);
        if (!parsed || parsed.type !== 'clip') {
            return res.status(400).json({ error: 'Invalid Clip URL' });
        }

        const headers = {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        };

        if (cookies) {
            headers['Cookie'] = cookies;
        }

        const response = await axios.get(
            `https://api.chzzk.naver.com/service/v1/clips/${parsed.id}`,
            { headers }
        );

        const data = response.data;

        if (!data.content) {
            return res.status(404).json({ error: 'Clip not found' });
        }

        const clip = data.content;

        res.json({
            id: clip.clipUID,
            type: 'clip',
            title: clip.clipTitle,
            thumbnail: clip.thumbnailImageUrl,
            duration: clip.duration,
            channelName: clip.ownerChannel?.channelName || 'Unknown',
            publishDate: clip.readablePublishDate,
            resolutions: [{
                quality: 'original',
                label: 'Original',
                url: clip.videoUrl,
            }],
            url,
        });

    } catch (error) {
        console.error('Error fetching Clip metadata:', error.message);
        res.status(500).json({
            error: 'Failed to fetch clip metadata',
            details: error.message
        });
    }
});

export default router;
