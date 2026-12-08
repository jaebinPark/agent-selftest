#!/bin/bash
# 이미지·영상 용량 상한 검사 (이미지 500KB, 영상 10MB). 상한은 앱에 맞게 바꾼다.
set -uo pipefail
IMG_MAX=$((500 * 1024)); VID_MAX=$((10 * 1024 * 1024))
fail=0
while IFS= read -r f; do
  [ -f "$f" ] || continue
  size=$(wc -c < "$f" | tr -d ' ')
  lower=$(printf '%s' "$f" | tr '[:upper:]' '[:lower:]')
  case "$lower" in
    *.png|*.jpg|*.jpeg|*.webp|*.gif|*.svg|*.avif) max=$IMG_MAX ;;
    *.mp4|*.webm|*.mov) max=$VID_MAX ;;
    *) continue ;;
  esac
  if [ "$size" -gt "$max" ]; then echo "용량 초과: $f ($((size / 1024))KB)"; fail=1; fi
done < <(git ls-files)
[ $fail -eq 0 ] && echo "용량 검사 통과" || { echo "용량 검사 실패"; exit 1; }
