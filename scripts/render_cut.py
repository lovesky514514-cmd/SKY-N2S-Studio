#!/usr/bin/env python3
"""Render a local N2S edit using installed FFmpeg. Original sources are read-only."""
import argparse, json, math, shutil, subprocess, tempfile
from pathlib import Path

def main():
    p=argparse.ArgumentParser()
    p.add_argument("manifest",type=Path);p.add_argument("media_dir",type=Path);p.add_argument("output",type=Path)
    p.add_argument("--proxy",action="store_true")
    args=p.parse_args()
    ffmpeg=shutil.which("ffmpeg");ffprobe=shutil.which("ffprobe")
    if not ffmpeg or not ffprobe: p.error("Install FFmpeg and ffprobe first; JSON/SRT remain usable.")
    if args.output.exists(): p.error("Output already exists; refusing to overwrite.")
    doc=json.loads(args.manifest.read_text(encoding="utf-8"))
    rows=doc.get("segments",[])
    if doc.get("version")!=1 or not 1<=len(rows)<=200: p.error("Invalid or empty edit manifest.")
    root=args.media_dir.resolve();width,height=(640,360) if args.proxy else (1280,720)
    with tempfile.TemporaryDirectory(prefix="n2s-cut-") as tmp:
        folder=Path(tmp);names=[]
        for i,s in enumerate(rows):
            name=s["name"];source=(root/name).resolve()
            if Path(name).name!=name or not source.is_relative_to(root) or not source.is_file(): p.error("Missing or invalid source: "+str(name))
            a,b=float(s["in"]),float(s["out"])
            if not math.isfinite(a+b) or not 0<=a<b<=86400: p.error("Invalid trim")
            checksum=s.get("checksum")
            if checksum:
                import hashlib
                with source.open("rb") as f:
                    first=f.read(1048576);f.seek(max(0,source.stat().st_size-1048576));last=f.read(1048576)
                actual="sample-sha256:"+str(source.stat().st_size)+":"+hashlib.sha256(first+last).hexdigest()
                if actual!=checksum:p.error("Source fingerprint mismatch: "+name)
            probe=json.loads(subprocess.check_output([ffprobe,"-v","error","-show_streams","-show_format","-of","json",str(source)]))
            if not any(x["codec_type"]=="video" for x in probe["streams"]):p.error("No video")
            if b>float(probe["format"]["duration"])+.1:p.error("Trim exceeds source duration")
            has_audio=any(x["codec_type"]=="audio" for x in probe["streams"])
            target=folder/f"part-{i:04d}.mp4";names.append(target.name)
            cmd=[ffmpeg,"-v","error","-nostdin","-ss",str(a),"-i",str(source)]
            if not has_audio:cmd+=["-f","lavfi","-i","anullsrc=r=48000:cl=stereo"]
            cmd+=["-t",str(b-a),"-map","0:v:0","-map","0:a:0" if has_audio else "1:a:0","-vf",f"scale={width}:{height}:force_original_aspect_ratio=decrease,pad={width}:{height}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24","-c:v","libx264","-pix_fmt","yuv420p","-preset","fast","-c:a","aac","-ar","48000","-ac","2","-af","apad","-shortest",str(target)]
            subprocess.run(cmd,check=True)
        listing=folder/"concat.txt";listing.write_text("".join("file '"+n+"'\n" for n in names),encoding="utf-8")
        subprocess.run([ffmpeg,"-v","error","-nostdin","-n","-f","concat","-safe","1","-i",str(listing),"-c","copy","-movflags","+faststart",str(args.output.resolve())],check=True)
    print("Rendered",args.output)
if __name__=="__main__":main()
