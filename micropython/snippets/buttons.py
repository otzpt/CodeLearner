import time
import sim                          # only on the PC: plays your finger
from machine import Pin

# The pull-up keeps the pin at 1; the button connects it to ground.
button = Pin(14, Pin.IN, Pin.PULL_UP)


def pressed():
    if button.value() == 1:         # 1 is released
        return False
    time.sleep_ms(50)               # real buttons bounce: look again
    return button.value() == 0


print(pressed())
sim.drive(14, 0)                    # press it
print(pressed())
