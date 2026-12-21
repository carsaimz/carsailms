#!/bin/bash
# Visual review shots against the live production deployment (fresh session each round).
set -u
SITE=https://carsailms.vercel.app
OUT=/home/z/my-project/screenshots
SESS=${SESS:-v$(date +%s)}
cd "$OUT"
s() { # path name [wait-seconds]
  local w=${3:-8}
  agent-browser open "$SITE$1" >/dev/null 2>&1
  agent-browser wait --load networkidle >/dev/null 2>&1
  sleep "$w"
  agent-browser screenshot "$2" >/dev/null 2>&1
  echo "shot $2 ($(agent-browser console 2>/dev/null | grep -c '\[error\]') errs)"
}
agent-browser set viewport 1440 900 >/dev/null
s /           r2-home.png
s /courses    r2-courses.png
s /about      r2-about.png 6
s /auth       r2-auth.png 6
agent-browser set viewport 390 844 >/dev/null
s /           r2-mobile.png 6
echo DONE
