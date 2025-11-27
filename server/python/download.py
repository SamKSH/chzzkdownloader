import sys
import json
import argparse
import yt_dlp
import os

def progress_hook(d):
    if d['status'] == 'downloading':
        try:
            total_bytes = d.get('total_bytes') or d.get('total_bytes_estimate') or 0
            downloaded_bytes = d.get('downloaded_bytes', 0)
            
            progress = 0
            if total_bytes > 0:
                progress = (downloaded_bytes / total_bytes) * 100

            # Send progress to Node.js via stdout
            print(json.dumps({
                'status': 'downloading',
                'progress': round(progress, 1),
                'speed': d.get('speed', 0),
                'eta': d.get('eta', 0),
                'fragment_index': d.get('fragment_index', 0),
                'fragment_count': d.get('fragment_count', 0)
            }), flush=True)
            
        except Exception as e:
            # Ignore progress errors to avoid breaking the stream
            pass

    elif d['status'] == 'finished':
        print(json.dumps({
            'status': 'merging',
            'progress': 100
        }), flush=True)

def download_video(url, output_path, cookies=None):
    ydl_opts = {
        'format': 'bestvideo+bestaudio/best',
        'outtmpl': output_path,
        'merge_output_format': 'mp4',
        'progress_hooks': [progress_hook],
        'quiet': True,
        'no_warnings': True,
        # Chzzk specific options if needed
        'http_headers': {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        }
    }

    if cookies:
        # Create a temporary cookie file
        cookie_file = output_path + '.cookies.txt'
        with open(cookie_file, 'w') as f:
            f.write(cookies)
        ydl_opts['cookiefile'] = cookie_file

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            print(json.dumps({'status': 'starting'}), flush=True)
            ydl.download([url])
            
        print(json.dumps({
            'status': 'completed',
            'outputPath': output_path
        }), flush=True)

    except Exception as e:
        print(json.dumps({
            'status': 'error',
            'error': str(e)
        }), flush=True)
        sys.exit(1)
        
    finally:
        # Clean up cookie file if it exists
        if cookies and os.path.exists(cookie_file):
            try:
                os.remove(cookie_file)
            except:
                pass

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='Chzzk Downloader')
    parser.add_argument('url', help='Video URL')
    parser.add_argument('output', help='Output file path (without extension)')
    parser.add_argument('--cookies', help='Cookies string', default=None)

    args = parser.parse_args()
    
    download_video(args.url, args.output, args.cookies)
