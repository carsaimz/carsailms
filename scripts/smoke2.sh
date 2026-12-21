#!/bin/bash
# Per-route smoke with console cleared before each navigation.
set -u
BASE=http://21.0.9.205:3100
r() {
  agent-browser console --clear >/dev/null 2>&1
  agent-browser open "$BASE$1" >/dev/null 2>&1
  agent-browser wait --load networkidle >/dev/null 2>&1
  sleep 1
  n=$(agent-browser console 2>/dev/null | grep -c "\[error\]")
  if [ "$n" -gt 0 ]; then
    echo "ERR[$n] $1 :: $(agent-browser console 2>/dev/null | grep '\[error\]' | head -1 | cut -c1-140)"
  else
    echo "ok  $1"
  fi
}
agent-browser set viewport 1440 900 >/dev/null
for p in / /courses /blog /about /contact /terms /verify /become-instructor /testimonials \
         /partners /donate /tools /ranking /premium /faq /docs /lab /auth /wizard /offline \
         /settings /student/dashboard /instructor/dashboard /admin/dashboard; do
  r "$p"
done
echo "SMOKE2 DONE"
