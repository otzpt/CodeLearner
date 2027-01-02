import sim                   # only on the PC: plays the sensor
from machine import ADC, PWM, Pin

sensor = ADC(26)
sim.set_adc(26, 32768)       # half way

raw = sensor.read_u16()      # 0 to 65535
volts = raw * 3.3 / 65535
print(raw, f"{volts:.2f} V")

led = PWM(Pin(15))           # switches on and off very fast
led.freq(1000)               # times per second
led.duty_u16(raw)            # part of the time it is on: the brightness
