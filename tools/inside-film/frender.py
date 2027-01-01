import sys,base64,subprocess,os
from playwright.sync_api import sync_playwright
mode,v=sys.argv[1],sys.argv[2]=="v"
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]);g=b.new_page();g.on("pageerror",lambda e:print("ERR",str(e)[:300]));g.goto("http://127.0.0.1:8123/w/film.html"+("?v" if v else ""));g.wait_for_function("window.ready",timeout=60000)
    fr=lambda t:base64.b64decode(g.evaluate("t=>draw(t)",t).split(",")[1])
    if mode=="still":
        for i,t in enumerate([1.8,4.8,7.4,9.2,12.5,15.2,16.9,18,18.9,21.0,22.1,23,24.3,25.8,28.5]):
            fr(t-.1);open(f"fs{'v' if v else 'w'}{i:02d}.jpg","wb").write(fr(t))
    else:
        out=f"film-{'v' if v else 'w'}.part.mp4";f=subprocess.Popen(["ffmpeg","-v","error","-y","-f","image2pipe","-c:v","mjpeg","-framerate","30","-i","-","-vf","format=yuv420p","-c:v","libx264","-preset","slow","-crf","23","-maxrate","1700k","-bufsize","3400k","-pix_fmt","yuv420p",out],stdin=subprocess.PIPE)
        for n in range(900): f.stdin.write(fr(n/30))
        f.stdin.close();assert f.wait()==0;os.rename(out,out.replace(".part",""))
    b.close()
