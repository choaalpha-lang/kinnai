#!/usr/bin/env python3
"""Build prototype/index.html (installable PWA entry) from kinnai-prototype.html.
kinnai-prototype.html is the artifact body (title, font link, style, markup, script).
Run:  python3 prototype/build.py
Outputs: index.html (PWA, fonts as files) and kinnai-artifact.html (single file, fonts inlined as base64, for publishing as an Artifact).
"""
import pathlib, re
here = pathlib.Path(__file__).resolve().parent
src = (here / 'kinnai-prototype.html').read_text(encoding='utf-8')
i = src.index('<style>')
lead, body = src[:i], src[i:]
title = re.search(r'<title>.*?</title>', lead, re.S).group(0)
head = f'''<!doctype html>
<html lang="th"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{title}
<meta name="description" content="KinNai ช่วยกลุ่มตัดสินใจเรื่องกินให้เร็วและง่าย (ต้นแบบ)">
<meta name="theme-color" content="#e64b35">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="KinNai">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="icon" href="icons/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<style>body{{margin:0}}[hidden]{{display:none!important}}</style>
<script>
window.__KINNAI_PWA=true;
if('serviceWorker' in navigator){{window.addEventListener('load',function(){{navigator.serviceWorker.register('sw.js').then(function(){{window.__KINNAI_SW='registered';window.dispatchEvent(new Event('kinnai-sw'))}},function(){{window.__KINNAI_SW='failed';window.dispatchEvent(new Event('kinnai-sw'))}})}})}}
else{{window.__KINNAI_SW='not supported'}}
</script>
</head><body>
'''
(here / 'index.html').write_text(head + body + '</body></html>\n', encoding='utf-8')
print('wrote', here / 'index.html')

# single-file build for the Artifact viewer: inline the self-hosted fonts
import base64
art = src
def inline(m):
    data = (here / m.group(1)).read_bytes()
    return "url(data:font/woff2;base64," + base64.b64encode(data).decode() + ")"
art = re.sub(r"url\((fonts/[^)]+\.woff2)\)", inline, art)
(here / 'kinnai-artifact.html').write_text(art, encoding='utf-8')
print('wrote', here / 'kinnai-artifact.html', len(art)//1024, 'KB')
