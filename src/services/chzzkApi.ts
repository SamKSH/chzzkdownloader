import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

export interface VideoMetadata {
    id: string;
    type: 'vod' | 'clip';
    title: string;
    thumbnail: string;
    duration: number;
    channelName: string;
    publishDate: string;
    resolutions: Resolution[];
    url: string;
}

export interface Resolution {
    quality: string;
    label: string;
    url: string;
}

export async function fetchVodMetadata(url: string, cookies?: string): Promise<VideoMetadata> {
    const response = await axios.post(`${API_BASE}/metadata/vod`, { url, cookies });
    return response.data;
}

export async function fetchClipMetadata(url: string, cookies?: string): Promise<VideoMetadata> {
    const response = await axios.post(`${API_BASE}/metadata/clip`, { url, cookies });
    return response.data;
}

export async function fetchMetadata(url: string, cookies?: string): Promise<VideoMetadata> {
    if (url.includes('/video/')) {
        return fetchVodMetadata(url, cookies);
    } else if (url.includes('/clips/')) {
        return fetchClipMetadata(url, cookies);
    } else {
        throw new Error('Invalid Chzzk URL');
    }
}
