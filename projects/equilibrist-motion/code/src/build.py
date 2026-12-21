"""python3 src/build.py  (run from the project folder; needs playwright+chromium, numpy, ffmpeg). cues from narration -> mix -> mp4 + cover."""
import subprocess, sys, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); py = sys.executable
def run(*a): print(">", *a); subprocess.run([py, *a], check=True, cwd=R)
run("src/cues.py"); run("src/score.py"); run("src/render.py", "--video", "out/equilibrist-motion.mp4"); run("src/render.py", "--still", "14", "out/equilibrist-motion-cover.png")
