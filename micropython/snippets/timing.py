import time
from machine import Pin

led = Pin(25, Pin.OUT)
INTERVAL = 500
last = time.ticks_ms()              # when we last did something
changes = 0

for _ in range(200):                # on a board: while True
    now = time.ticks_ms()
    if time.ticks_diff(now, last) >= INTERVAL:
        last = now
        led.toggle()
        changes += 1
        print("on" if led.value() else "off")
    # here you can read buttons: nothing is blocked
    time.sleep_ms(10)

print(changes, "changes")
