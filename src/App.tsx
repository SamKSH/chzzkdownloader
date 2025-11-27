import { useState, useEffect } from 'react';
import { UrlInput } from './components/UrlInput';
import { DownloadCard } from './components/DownloadCard';
import { fetchMetadata } from './services/chzzkApi';
import type { VideoMetadata } from './services/chzzkApi';
import { downloadManager } from './services/downloadManager';
import type { DownloadProgress } from './services/downloadManager';
import './styles/main.css';
import './styles/App.css';

interface DownloadItem {
  metadata: VideoMetadata;
  downloadId?: string;
  progress?: DownloadProgress;
}

function App() {
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cookies, setCookies] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  const handleAddUrl = async (url: string) => {
    setLoading(true);
    setError(null);

    try {
      const metadata = await fetchMetadata(url, cookies || undefined);

      setDownloads(prev => [
        ...prev,
        { metadata }
      ]);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || '메타데이터를 가져오는데 실패했습니다');
      console.error('Error fetching metadata:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (index: number, quality: string) => {
    const item = downloads[index];
    if (!item) return;

    const resolution = item.metadata.resolutions.find(r => r.quality === quality);
    if (!resolution) return;

    try {
      const downloadId = await downloadManager.startDownload(
        item.metadata.id,
        resolution.url,
        quality,
        item.metadata.title,
        cookies || undefined,
        (progress) => {
          setDownloads(prev => {
            const newDownloads = [...prev];
            if (newDownloads[index]) {
              newDownloads[index] = {
                ...newDownloads[index],
                downloadId,
                progress,
              };
            }
            return newDownloads;
          });
        }
      );

      setDownloads(prev => {
        const newDownloads = [...prev];
        if (newDownloads[index]) {
          newDownloads[index] = {
            ...newDownloads[index],
            downloadId,
          };
        }
        return newDownloads;
      });
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || '다운로드를 시작하는데 실패했습니다');
      console.error('Error starting download:', err);
    }
  };

  const handlePause = async (index: number) => {
    const item = downloads[index];
    if (!item?.downloadId) return;

    try {
      await downloadManager.pauseDownload(item.downloadId);
    } catch (err: any) {
      console.error('Error pausing download:', err);
    }
  };

  const handleResume = async (index: number) => {
    const item = downloads[index];
    if (!item?.downloadId) return;

    try {
      await downloadManager.resumeDownload(item.downloadId);
    } catch (err: any) {
      console.error('Error resuming download:', err);
    }
  };

  const handleCancel = async (index: number) => {
    const item = downloads[index];

    if (item?.downloadId) {
      try {
        await downloadManager.cancelDownload(item.downloadId);
      } catch (err: any) {
        console.error('Error cancelling download:', err);
      }
    }

    // Remove from list
    setDownloads(prev => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    return () => {
      downloadManager.disconnect();
    };
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <h1>🎬 치지직 다운로더</h1>
              <p className="text-secondary">VOD & 클립 다운로드</p>
            </div>
            <button
              className="btn btn-secondary"
              onClick={() => setShowSettings(!showSettings)}
            >
              ⚙️ 설정
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          {showSettings && (
            <div className="settings-panel glass-card fade-in">
              <h2>⚙️ 설정</h2>
              <div className="setting-item">
                <label htmlFor="cookies" className="font-bold">
                  쿠키 (연령 제한 콘텐츠 접근용)
                </label>
                <textarea
                  id="cookies"
                  className="input"
                  placeholder="브라우저 개발자 도구에서 복사한 쿠키를 붙여넣으세요..."
                  value={cookies}
                  onChange={(e) => setCookies(e.target.value)}
                  rows={3}
                />
                <p className="text-secondary text-sm mt-sm">
                  💡 치지직 사이트에서 F12 → Network → 요청 헤더의 Cookie 값을 복사하세요
                </p>
              </div>
            </div>
          )}

          <UrlInput onAddUrl={handleAddUrl} />

          {loading && (
            <div className="loading-message glass-card fade-in">
              <div className="spinner"></div>
              <p>메타데이터를 가져오는 중...</p>
            </div>
          )}

          {error && (
            <div className="error-message glass-card fade-in">
              <p>❌ {error}</p>
              <button
                className="btn btn-secondary"
                onClick={() => setError(null)}
              >
                닫기
              </button>
            </div>
          )}

          <div className="downloads-list">
            {downloads.length === 0 && !loading && (
              <div className="empty-state glass-card">
                <div className="empty-icon">📥</div>
                <h2>다운로드 대기열이 비어있습니다</h2>
                <p className="text-secondary">
                  위에 치지직 VOD 또는 클립 URL을 추가하여 시작하세요
                </p>
              </div>
            )}

            {downloads.map((item, index) => (
              <DownloadCard
                key={`${item.metadata.id}-${index}`}
                metadata={item.metadata}
                progress={item.progress}
                onDownload={(quality) => handleDownload(index, quality)}
                onPause={() => handlePause(index)}
                onResume={() => handleResume(index)}
                onCancel={() => handleCancel(index)}
              />
            ))}
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p className="text-secondary text-sm">
            Made with ❤️ for Chzzk users | 개인 사용 목적으로만 사용하세요
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
