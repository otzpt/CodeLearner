import time

LASTS = {"green": 3000, "yellow": 1000, "red": 2000}    # milliseconds
NEXT = {"green": "yellow", "yellow": "red", "red": "green"}

state = "red"
since = time.ticks_ms()             # when this state began

for _ in range(70):                 # on a board: while True
    now = time.ticks_ms()
    if time.ticks_diff(now, since) >= LASTS[state]:     # its time is up
        state = NEXT[state]
        since = now
        print(state)
    time.sleep_ms(100)
