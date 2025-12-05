# Chzzk Downloader (치지직 다운로더)

네이버 치지직(Chzzk) VOD를 고화질로 다운로드할 수 있는 모던한 웹 기반 애플리케이션입니다.
직관적인 인터페이스로 누구나 쉽게 사용할 수 있으며, 완벽한 재생 호환성을 제공합니다.

![Chzzk Downloader](https://github.com/user-attachments/assets/placeholder.png)

## 주요 기능

- ✨ **모던 UI**: 깔끔하고 반응형인 디자인
- 🎥 **고화질 지원**: 최대 1080p 60fps 원본 화질 다운로드
- 🚀 **고속 다운로드**: `yt-dlp` 기반의 멀티스레드 다운로드 지원
- 📦 **완벽한 재생**: 비디오/오디오를 표준 MP4/MKV 포맷으로 자동 병합 (VLC, IINA, 퀵타임 등 재생 가능)
- 🍪 **연령 제한 컨텐츠**: 로그인 쿠키를 통한 성인 인증 영상 다운로드 지원
- 🖥️ **크로스 플랫폼**: macOS, Windows, Linux 완벽 지원

## 필수 요구사항

사용 전 다음 프로그램들이 설치되어 있어야 합니다:

1. **Node.js** (v18 이상)
   - [Node.js 다운로드](https://nodejs.org/)
2. **Python** (v3.7 이상)
   - [Python 다운로드](https://www.python.org/downloads/)
   - **Windows 사용자 주의**: 설치 시 "Add Python to PATH" 옵션을 반드시 체크해주세요.

## 설치 방법

1. **저장소 복제 (또는 코드 다운로드)**
   ```bash
   git clone https://github.com/SamKSH/chzzkdownloader.git
   cd chzzkdownloader
   ```

2. **Node.js 패키지 설치**
   ```bash
   npm install
   ```

3. **Python 패키지 설치**
   ```bash
   pip install -r server/python/requirements.txt
   ```
   *(참고: 시스템에 따라 `pip` 대신 `pip3`를 사용해야 할 수 있습니다)*

## 사용 방법

1. **애플리케이션 실행**
   ```bash
   npm run start
   ```
   이 명령어는 백엔드 서버와 프론트엔드 화면을 동시에 실행합니다.

2. **브라우저 접속**
   - `http://localhost:5173` 주소로 접속합니다.

3. **영상 다운로드**
   - 치지직 VOD 주소를 복사합니다 (예: `https://chzzk.naver.com/video/12345678`)
   - 입력창에 주소를 붙여넣습니다.
   - 원하는 해상도를 선택합니다.
   - "다운로드 시작" 버튼을 클릭합니다.

4. **파일 확인**
   - 다운로드된 영상은 `~/Downloads/ChzzkDownloads` (다운로드 폴더 내 ChzzkDownloads)에 저장됩니다.

## 문제 해결

### "Python not found" 오류
- Python이 설치되어 있는지, 그리고 시스템 PATH에 추가되어 있는지 확인해주세요.
- 터미널에서 `python --version` 또는 `python3 --version`을 입력하여 확인 가능합니다.

### 다운로드가 멈추거나 실패할 때
- 인터넷 연결을 확인해주세요.
- 연령 제한이 걸린 영상이라면, 설정 메뉴에서 `NID_AUT`와 `NID_SES` 쿠키값을 입력해야 합니다.

#### 🍪 쿠키값(NID_AUT, NID_SES) 찾는 방법
1. 브라우저에서 [네이버](https://www.naver.com)에 접속하여 로그인합니다.
2. `F12` 키를 눌러 개발자 도구를 엽니다.
3. **Application** (애플리케이션) 탭을 클릭합니다.
4. 좌측 메뉴의 **Cookies** (쿠키) > `https://naver.com`을 선택합니다.
5. 목록에서 `NID_AUT`와 `NID_SES`를 찾아 **Value** (값)을 복사합니다.
6. 다운로더의 설정(Settings) 메뉴에 붙여넣습니다.

### "FFmpeg not found"
- `yt-dlp`가 자동으로 처리하지만, 문제가 발생할 경우 FFmpeg를 직접 설치해보세요:
  - **Mac**: `brew install ffmpeg`
  - **Windows**: [FFmpeg 다운로드](https://ffmpeg.org/download.html) 후 PATH에 추가

## 라이선스

이 프로젝트는 MIT 라이선스를 따릅니다.
