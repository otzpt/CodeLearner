from machine import Pin

led = Pin(25, Pin.OUT)      # pin 25 as an output
led.on()                    # 1: 3.3 volts
print(led.value())
led.off()                   # 0
led.toggle()                # the other way round
print(led.value())
led.value(0)                # the same as off()
print(led.value())
