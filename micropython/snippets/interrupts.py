import sim                          # only on the PC: plays your finger
from machine import Pin

presses = 0


def on_press(pin):                  # keep it tiny: count, or set a flag
    global presses                  # the one outside the function
    presses += 1


button = Pin(14, Pin.IN, Pin.PULL_UP)
# FALLING: from 1 to 0, when the button goes down
button.irq(handler=on_press, trigger=Pin.IRQ_FALLING)

sim.drive(14, 0)                    # press
sim.drive(14, 1)                    # let go
sim.drive(14, 0)                    # press again
print(presses)
