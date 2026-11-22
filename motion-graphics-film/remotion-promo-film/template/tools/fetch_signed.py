# python tools/fetch_signed.py <out_path> <signed_url>
# Downloads a signed storage URL (e.g. an ElevenLabs generation captured from the page's own Download action) with
# curl. Keep the URL EXACTLY as captured — every query parameter, including response-content-disposition, is part
# of the signature; dropping one returns 403. Signed links expire (≈ 2 h): fetch right after capturing.
import os, subprocess, sys

out, url = sys.argv[1], sys.argv[2]
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
r = subprocess.run(['curl', '-s', '-L', '-w', '%{http_code}', '-o', out, url], capture_output=True, text=True)
size = os.path.getsize(out) if os.path.exists(out) else 0
print(f'http {r.stdout} · {size} bytes → {out}')
if r.stdout != '200' or size < 1000:
    sys.exit('download failed — recapture the link (expired? truncated? a query parameter dropped?)')
d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=sample_rate,channels', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.split()
print('ffprobe:', d)
