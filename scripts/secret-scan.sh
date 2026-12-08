#!/bin/bash
# 비밀값 패턴 검사 (기본). git이 추적하는 파일 + 빌드 결과물을 검사한다.
# 전용 도구(gitleaks 등)는 설치 시 공식 문서로 선정해 추가한다.
set -uo pipefail
RE='(sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|-----BEGIN [A-Z ]*PRIVATE KEY)'
found=0
files=$(git ls-files 2>/dev/null)
for d in _site dist; do [ -d "$d" ] && files="$files"$'\n'"$(find "$d" -type f)"; done
while IFS= read -r f; do
  [ -f "$f" ] || continue
  case "$f" in scripts/secret-scan.sh) continue ;; esac
  if grep -IqE "$RE" "$f"; then echo "비밀값 의심: $f"; found=1; fi
done <<< "$files"
if git ls-files --error-unmatch .env >/dev/null 2>&1; then echo ".env가 git에 들어 있습니다"; found=1; fi
[ $found -eq 0 ] && echo "비밀값 검사 통과" || { echo "비밀값 검사 실패"; exit 1; }
