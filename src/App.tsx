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
  const [nidAut, setNidAut] = useState('');
  const [nidSes, setNidSes] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  const getCookieString = () => {
    if (!nidAut && !nidSes) return undefined;
    return `NID_AUT=${nidAut}; NID_SES=${nidSes}`;
  };

  const handleAddUrl = async (url: string) => {
    setLoading(true);
    setError(null);

    try {
      const metadata = await fetchMetadata(url, getCookieString());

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
        getCookieString(),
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

  // ... (pause, resume, cancel handlers remain the same)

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
              onClick={() => setShowSettings(true)}
            >
              ⚙️ 설정
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          {showSettings && (
            <div className="modal-overlay" onClick={() => setShowSettings(false)}>
              <div className="modal-content glass-card fade-in" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h2>⚙️ 설정</h2>
                  <button className="close-btn" onClick={() => setShowSettings(false)}>×</button>
                </div>

                <div className="setting-group">
                  <h3>연령 제한 콘텐츠 접근 설정</h3>
                  <p className="text-secondary text-sm mb-md">
                    성인 인증이 필요한 영상을 다운로드하려면 쿠키 정보가 필요합니다.
                  </p>

                  <div className="setting-item">
                    <label htmlFor="nid_aut">NID_AUT</label>
                    <input
                      id="nid_aut"
                      type="text"
                      className="input"
                      placeholder="NID_AUT 값을 입력하세요"
                      value={nidAut}
                      onChange={(e) => setNidAut(e.target.value)}
                    />
                  </div>

                  <div className="setting-item">
                    <label htmlFor="nid_ses">NID_SES</label>
                    <input
                      id="nid_ses"
                      type="text"
                      className="input"
                      placeholder="NID_SES 값을 입력하세요"
                      value={nidSes}
                      onChange={(e) => setNidSes(e.target.value)}
                    />
                  </div>

                  <div className="help-text">
                    <p>💡 <strong>쿠키 값 찾는 법:</strong></p>
                    <ol>
                      <li>네이버 로그인 후 F12 (개발자 도구)</li>
                      <li>Application 탭 → Cookies → https://naver.com</li>
                      <li>NID_AUT, NID_SES 값 복사</li>
                    </ol>
                  </div>
                </div>

                <div className="modal-footer">
                  <button className="btn btn-primary" onClick={() => setShowSettings(false)}>
                    저장 및 닫기
                  </button>
                </div>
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
