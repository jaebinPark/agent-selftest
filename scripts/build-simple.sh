#!/bin/bash
# 단순형 빌드: 배포할 파일만 _site/로 복사한다 (테스트·문서·설정은 공개하지 않음).
# 빌드형(Vite 등)으로 바꾸면 package.json의 build를 바꾸고 이 파일은 지운다.
set -euo pipefail
rm -rf _site
mkdir -p _site
cp index.html _site/
for d in css js assets; do
  [ -d "$d" ] && cp -R "$d" _site/
done
for f in manifest.webmanifest sw.js favicon.ico robots.txt; do
  [ -f "$f" ] && cp "$f" _site/
done
touch _site/.nojekyll
echo "빌드 완료: _site/"
