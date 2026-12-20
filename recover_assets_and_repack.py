#!/usr/bin/env python3
"""Healing City Lab 离线修复包：按使用者提供的明确资源URL下载并生成可部署 ZIP。
无清单地址时仅执行完整性核查、打包，不假装已恢复缺失原图。
Requires Python 3.10+ standard library only.
"""
from __future__ import annotations
import csv, hashlib, os, re, sys, time, urllib.parse, urllib.request, zipfile
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
MANIFEST = Path(__file__).resolve().parent / '缺失R7素材待补清单.csv'
OUT = SITE.parent / 'HealingCityLab_R10_补素材后部署.zip'
LOG = SITE.parent / 'HealingCityLab_R10_素材恢复记录.txt'
MAX_SIZE=65_000_000

def safe_target(value: str) -> Path:
    if not value or value.startswith(('/', '\\')) or re.match(r'^[A-Za-z]:',value):
        raise ValueError('路径不可为空、盘符或绝对路径')
    path = (SITE / value).resolve()
    if not path.is_relative_to(SITE.resolve()) or value.replace('\\','/').startswith(('tools/','history/')):
        raise ValueError('非法目标路径')
    return path

def download(url:str) -> bytes:
    parsed=urllib.parse.urlsplit(url)
    if parsed.scheme!='https' or not parsed.hostname or parsed.username or parsed.password:
        raise ValueError('必须提供不含账号密码的 HTTPS 原素材直链')
    request=urllib.request.Request(url,headers={'User-Agent':'HealingCityLab-R10-AssetRecovery/1.0'})
    with urllib.request.urlopen(request,timeout=20) as response:
        final=urllib.parse.urlsplit(response.geturl())
        if final.scheme!='https': raise ValueError('重定向目标不是 HTTPS')
        if int(response.headers.get('Content-Length') or 0)>MAX_SIZE:raise ValueError('文件超出65MB限额')
        payload=response.read(MAX_SIZE+1)
    if len(payload)>MAX_SIZE:raise ValueError('文件超出65MB限额')
    if not payload:raise ValueError('下载内容为空')
    return payload

def check_type(data:bytes,path:Path):
    ext=path.suffix.lower()
    expected={'.pdf':data.startswith(b'%PDF-'),'.png':data.startswith(b'\x89PNG\r\n\x1a\n'),'.webp':data[:4]==b'RIFF' and data[8:12]==b'WEBP', '.jpg':data.startswith(b'\xff\xd8'), '.jpeg':data.startswith(b'\xff\xd8'), '.mp3':data.startswith(b'ID3') or data.startswith(b'\xff\xfb') or data.startswith(b'\xff\xf3')}
    if ext not in expected:raise ValueError('只允许图片/PDF/MP3，扩展名必须正确')
    if not expected[ext]:raise ValueError('下载文件类型与目标扩展名不一致')

def switch_official_photos_if_complete(lines:list[str]):
    directory=SITE/'assets/updates/art-healing-2026-10-22'
    originals=[directory/f'original-{n:02}.webp' for n in range(1,6)]
    if not all(x.is_file() for x in originals):
        lines.append('10月22日公告：原始5张WebP尚未完整，继续使用带有明确标注的公告视觉页。')
        return
    js=SITE/'app.js';text=js.read_text('utf-8')
    pattern=r"(  'art-healing-human-factors-2026-10-22': \{.*?\n    images:)\['assets/updates/art-healing-2026-10-22/announcement.png'\]"
    replacement="\\g<1>['"+"','".join(f'assets/updates/art-healing-2026-10-22/{x.name}' for x in originals)+"']"
    new,num=re.subn(pattern,replacement,text,count=1,flags=re.S)
    if num:
        js.write_text(new,'utf-8')
        html=SITE/'index.html';ht=html.read_text('utf-8')
        ht=ht.replace('src="assets/updates/art-healing-2026-10-22/announcement.png"','src="assets/updates/art-healing-2026-10-22/original-01.webp"')
        html.write_text(ht,'utf-8')
        lines.append('5张原图齐全：已更新公告图片组与轮播封面；请确认图片内容和展示顺序。')


def pack(lines:list[str]):
    # Recalculate the file manifest after any downloaded materials or automatic page edits.
    manifest=SITE/'FILE_MANIFEST.sha256'
    with manifest.open('w',encoding='utf-8') as f:
        for target in sorted((p for p in SITE.rglob('*') if p.is_file() and p != manifest),key=lambda p:p.relative_to(SITE).as_posix()):
            with target.open('rb') as stream:
                checksum=hashlib.file_digest(stream,'sha256').hexdigest()
            f.write(f'{checksum}  {target.relative_to(SITE).as_posix()}\n')
    with zipfile.ZipFile(OUT,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7,allowZip64=True) as z:
        files=sorted((x for x in SITE.rglob('*') if x.is_file()),key=lambda x:x.relative_to(SITE).as_posix())
        for f in files:
            if f.suffix.lower() == '.zip':continue
            arc=f.relative_to(SITE).as_posix()
            z.write(f,arc)
    lines.append(f'部署ZIP：{OUT}（{OUT.stat().st_size/1024/1024:.1f} MiB；文件{len(files)}项）')

def main():
    report=['Healing City Lab | R10 资源恢复记录',time.strftime('%Y-%m-%d %H:%M:%S'),'', '注意：没有下载成功的资料不能算已恢复。']
    success=skip=failure=0
    if MANIFEST.exists():
        with MANIFEST.open('r',encoding='utf-8-sig',newline='') as f:
            rows=csv.DictReader(f)
            for row in rows:
                rel=(row.get('relative_path') or '').strip()
                url=(row.get('source_url') or '').strip()
                if not rel:continue
                if not url:
                    skip+=1;report.append(f'未提供原图链接（未下载）：{rel}');continue
                try:
                    target=safe_target(rel)
                    if target.exists():
                        report.append(f'已有本地素材（不覆盖）：{rel}');skip+=1;continue
                    payload=download(url);check_type(payload,target)
                    target.parent.mkdir(parents=True,exist_ok=True)
                    target.write_bytes(payload);success+=1
                    report.append(f'下载成功：{rel} SHA256={hashlib.sha256(payload).hexdigest()[:12]}')
                except Exception as e:
                    failure+=1;report.append(f'下载失败：{rel} / {type(e).__name__} {str(e)[:160]}')
    switch_official_photos_if_complete(report)
    pack(report)
    report+=['',f'下载成功 {success} / 待补或已存在 {skip} / 失败 {failure}', '不能从这份R9离线包直接推出之前提及的44项R7原图文件名或直链。']
    LOG.write_text('\n'.join(report)+'\n','utf-8')
    print('\n'.join(report[-8:]))
    return 0 if not failure else 2

if __name__ == '__main__': sys.exit(main())
