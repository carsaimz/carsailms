#!/bin/bash
# Screenshot key public pages of the deployed Carsai Academy front-end.
set -u
OUT=/home/z/my-project/screenshots
cd "$OUT"
SITE=https://carsailms.vercel.app
shot() { # name path
  agent-browser open "$SITE$2" >/dev/null 2>&1
  agent-browser wait --load networkidle >/dev/null 2>&1
  sleep 1.5
  agent-browser screenshot "$1" >/dev/null 2>&1 && echo "saved $1"
}
agent-browser set viewport 1440 900 >/dev/null
shot home.png          /
shot courses.png       /courses
shot about.png         /about
shot blog.png          /blog
shot verify.png        /verify
shot faq.png           /faq
shot tools.png         /tools
shot become.png        /become-instructor
agent-browser set viewport 390 844 >/dev/null
shot mobile-home.png   /
echo "DONE"
