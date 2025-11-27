# Chzzk Downloader (치지직 다운로더)

A modern, web-based downloader for Naver Chzzk (치지직) VODs.
Supports high-quality video downloads (up to 1080p) with a clean and user-friendly interface.

![Chzzk Downloader](https://github.com/user-attachments/assets/placeholder.png)

## Features

- ✨ **Modern UI**: Clean and responsive design
- 🎥 **High Quality**: Download VODs in up to 1080p 60fps
- 🚀 **Fast Download**: Multi-threaded downloading using `yt-dlp`
- 📦 **Perfect Playback**: Merges video/audio into standard MP4/MKV formats
- 🍪 **Age-restricted Content**: Support for login-required videos via cookies
- 🖥️ **Cross-Platform**: Works on macOS, Windows, and Linux

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - [Download Node.js](https://nodejs.org/)
2. **Python** (v3.7 or higher)
   - [Download Python](https://www.python.org/downloads/)
   - **Windows Users**: Make sure to check "Add Python to PATH" during installation.

## Installation

1. **Clone the repository** (or download source code)
   ```bash
   git clone https://github.com/yourusername/chzzk-downloader.git
   cd chzzk-downloader
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r server/python/requirements.txt
   ```
   *(Note: On some systems, use `pip3` instead of `pip`)*

## Usage

1. **Start the application**
   ```bash
   npm run start
   ```
   This command starts both the backend server and the frontend interface.

2. **Open your browser**
   - Go to `http://localhost:5173`

3. **Download a Video**
   - Copy a Chzzk VOD URL (e.g., `https://chzzk.naver.com/video/12345678`)
   - Paste it into the input field
   - Select your desired resolution
   - Click "Download Start"

4. **Find your files**
   - Downloaded videos are saved in `~/Downloads/ChzzkDownloads`

## Troubleshooting

### "Python not found" error
- Ensure Python is installed and added to your system PATH.
- Try running `python --version` or `python3 --version` in your terminal.

### Download stuck or fails
- Check your internet connection.
- If the video is age-restricted, you need to provide your `NID_AUT` and `NID_SES` cookies in the settings.

### "FFmpeg not found"
- `yt-dlp` usually handles this, but if you have issues, install FFmpeg:
  - **Mac**: `brew install ffmpeg`
  - **Windows**: [Download FFmpeg](https://ffmpeg.org/download.html) and add to PATH.

## License

This project is licensed under the MIT License.
