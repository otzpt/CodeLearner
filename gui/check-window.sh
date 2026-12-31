#!/bin/sh
# Opens the real window on a display nobody sees, and checks that it asked
# the engine for the courses, got them, and that GTK complained about nothing.
# Needs Xvfb and dbus-daemon. Run after `make`. Leaves its log and its
# settings in a new folder under /tmp, and says which when it fails.
cd "$(dirname "$0")" || exit 1
scratch=$(mktemp -d) || exit 1
mkdir -m 700 "$scratch/run"

# Its own bus and folders: it must not reach a CodeLearner that is open. The
# bus has no service folders, so it cannot start a second set of desktop
# services next to the user's.
cat > "$scratch/bus.conf" <<'END'
<!DOCTYPE busconfig PUBLIC "-//freedesktop//DTD D-Bus Bus Configuration 1.0//EN"
 "http://www.freedesktop.org/standards/dbus/1.0/busconfig.dtd">
<busconfig>
  <type>session</type>
  <listen>unix:tmpdir=/tmp</listen>
  <auth>EXTERNAL</auth>
  <policy context="default">
    <allow send_destination="*" eavesdrop="true"/>
    <allow eavesdrop="true"/>
    <allow own="*"/>
  </policy>
</busconfig>
END
env -u WAYLAND_DISPLAY -u DBUS_SESSION_BUS_ADDRESS -u CODELEARNER_LANG \
    GDK_BACKEND=x11 GSK_RENDERER=cairo LC_ALL=C.UTF-8 GTK_A11Y=none XDG_RUNTIME_DIR="$scratch/run" \
    XDG_CONFIG_HOME="$scratch/config" CODELEARNER_PRACTICE_DIR="$scratch/practice" \
    timeout 8 xvfb-run -a dbus-run-session --config-file="$scratch/bus.conf" -- ./codelearner-gui --debug > "$scratch/log" 2>&1

if ! grep -q 'engine > {"courses"' "$scratch/log"; then
    echo "FAIL  the window did not get the list of courses ($scratch/log):"
    head -20 "$scratch/log"
    exit 1
fi
if grep -E "\(codelearner-gui:.*(CRITICAL|WARNING)|Theme parser|codelearner-gui: " "$scratch/log"; then
    echo "FAIL  the window complained ($scratch/log)"
    exit 1
fi
echo "window: ok"
