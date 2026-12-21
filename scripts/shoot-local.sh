#!/bin/bash
# Capture visual review screenshots from the local production server.
set -u
BASE=http://21.0.9.205:3100
OUT=/home/z/my-project/screenshots
cd "$OUT"
s() { agent-browser open "$BASE$1" >/dev/null 2>&1; agent-browser wait --load networkidle >/dev/null 2>&1; sleep 1.2; agent-browser screenshot "$2" >/dev/null 2>&1; echo "shot $2"; }
agent-browser set viewport 1440 900 >/dev/null
s /                 v1-home.png
s /courses          v1-courses.png
s /about            v1-about.png
s /faq              v1-faq.png
s /auth             v1-auth.png
agent-browser set viewport 390 844 >/dev/null
s /                 v1-mobile.png
echo DONE
