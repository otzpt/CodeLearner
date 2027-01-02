import time
from machine import Pin

led = Pin(25, Pin.OUT)
start = time.ticks_ms()             # a clock in milliseconds

for _ in range(3):                  # on a board: while True
    led.on()
    time.sleep_ms(200)              # nothing else happens meanwhile
    led.off()
    time.sleep_ms(300)

# ticks_diff(later, earlier): a plain - fails when the clock starts again at 0
print(time.ticks_diff(time.ticks_ms(), start), "ms")
