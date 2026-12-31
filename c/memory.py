"""Runs inside gdb (see memory.js): follows ./program one line at a time and
writes steps.json, with what was in memory before each line ran.

A step: {line, output, frames: [{name, boxes}], heap: [box], signal}
A box:  {name, type, cells, freed}
A cell: {label, value, at, size, to}: the bytes it occupies, and for a pointer
        the address it holds.
"""

import json
import struct

import gdb

MAX_STEPS = 300
MAX_CELLS = 16      # of one variable or block
MAX_FRAMES = 12
MAX_BLOCKS = 256    # as in heap.c
SOURCE = "main.c"

POINTER = gdb.TYPE_CODE_PTR
ARRAY = gdb.TYPE_CODE_ARRAY
FIELDS = (gdb.TYPE_CODE_STRUCT, gdb.TYPE_CODE_UNION)


def text_at(address):
    """The string at an address, quoted, or None if there is none to read."""
    data = b""
    while len(data) < 40 and b"\0" not in data:
        try:
            data += bytes(gdb.selected_inferior().read_memory(address + len(data), 1))
        except gdb.MemoryError:
            return None
    word, end, _ = data.partition(b"\0")
    if any(byte < 32 and byte not in b"\n\t\r\x1b" for byte in word):
        return None
    return json.dumps(word.decode("utf-8", "replace"), ensure_ascii=False)[:-1] + ('"' if end else '..."')


def scalar(value, kind):
    if kind.code == gdb.TYPE_CODE_INT and kind.sizeof == 1:
        number = int(value)
        name = kind.name or ""
        if "char" in name and 32 <= number < 127:
            return "'%c'" % number
        if "char" in name and number in (0, 9, 10, 13):
            return {0: "'\\0'", 9: "'\\t'", 10: "'\\n'", 13: "'\\r'"}[number]
        return str(number)
    return str(value)


class Step:
    """Turns gdb values into boxes, and remembers the type of what each
    pointer points to: that is how a block from malloc gets its shape."""

    def __init__(self):
        self.targets = {}

    def cells(self, value, label="", out=None):
        out = [] if out is None else out
        if len(out) > MAX_CELLS:
            return out
        kind = value.type.strip_typedefs()
        if kind.code in FIELDS:
            for field in kind.fields():
                if field.name and not field.is_base_class:
                    self.cells(value[field], (label + "." if label else "") + field.name, out)
        elif kind.code == ARRAY:
            low, high = kind.range()
            for i in range(low, min(high, low + MAX_CELLS) + 1):
                self.cells(value[i], "%s[%d]" % (label, i), out)
        else:
            cell = {"label": label, "at": str(int(value.address)), "size": kind.sizeof}
            if kind.code == POINTER:
                address = int(value)
                target = kind.target().strip_typedefs()
                cell["value"] = "NULL" if address == 0 else ""
                if address != 0:
                    cell["to"] = str(address)
                    if target.code == gdb.TYPE_CODE_FUNC:
                        symbol = gdb.execute("info symbol %d" % address, to_string=True)
                        cell["value"] = symbol.split(" ")[0]
                        del cell["to"]
                    elif target.code == gdb.TYPE_CODE_INT and target.sizeof == 1:
                        cell["value"] = text_at(address) or ""
                    if target.sizeof > 0 and target.code not in (gdb.TYPE_CODE_VOID, gdb.TYPE_CODE_FUNC):
                        self.targets.setdefault(address, target)
            else:
                cell["value"] = scalar(value, kind)
            out.append(cell)
        return out

    def box(self, name, value):
        cells = self.cells(value)
        more = len(cells) > MAX_CELLS
        return {"name": name, "type": str(value.type), "cells": cells[:MAX_CELLS], "more": more}


def in_program(frame):
    where = frame.find_sal()
    return where.symtab is not None and where.symtab.filename.endswith(SOURCE)


def variables(frame):
    """The frame's variables whose declaration was reached, outer first."""
    found = []
    names = set()
    block = frame.block()
    while block is not None and not (block.is_global or block.is_static):
        here = [s for s in block if (s.is_variable or s.is_argument) and s.name not in names]
        names.update(s.name for s in here)
        found = here + found
        if block.function is not None:
            break
        block = block.superblock
    return found


def globals_of(frame):
    symtab = frame.find_sal().symtab
    return [s for b in (symtab.global_block(), symtab.static_block()) for s in b
            if s.is_variable and s.symtab.filename.endswith(SOURCE)]


# Variables whose declaration has already run, as (depth, name, line). Before
# that, their memory holds whatever was there, which would only confuse.
declared = set()


def take_step(types):
    frame = gdb.newest_frame()
    frames = []
    while frame is not None and in_program(frame) and frame.type() == gdb.NORMAL_FRAME:
        frames.append(frame)
        frame = frame.older()
    frames.reverse()
    step = Step()
    shown = []
    here = set()

    values = [(s.name, s.value()) for s in globals_of(frames[0])]
    if values:
        shown.append({"name": "", "boxes": [step.box(n, v) for n, v in values]})
    for depth, frame in enumerate(frames):
        line = frame.find_sal().line
        boxes = []
        for symbol in variables(frame):
            key = (depth, symbol.name, symbol.line)
            if symbol.is_argument or key in declared or line > symbol.line:
                here.add(key)
                boxes.append(step.box(symbol.name, symbol.value(frame)))
        shown.append({"name": frame.name(), "boxes": boxes})
    declared.intersection_update(here)
    declared.update(here)

    return {
        "line": frames[-1].find_sal().line,
        "frames": shown if len(shown) <= MAX_FRAMES else shown[:2] + [{"name": "...", "boxes": []}] + shown[3 - MAX_FRAMES:],
        "heap": heap(step, types),
        "output": open("output", encoding="utf-8", errors="replace").read()[-2000:],
    }


def heap(step, types):
    start = int(gdb.parse_and_eval("(long)&codelearner_heap"))
    raw = bytes(gdb.selected_inferior().read_memory(start, 24 * MAX_BLOCKS))
    blocks = [b for b in struct.iter_unpack("QQQ", raw) if b[0] != 0]
    boxes = {}
    # A block's shape comes from a pointer to it, and that pointer may itself
    # be in another block, so go on until no new one gets a shape.
    waiting = dict((b[0], b) for b in blocks)
    for address, size, in_use in blocks:
        if not in_use:
            boxes[address] = {"name": "", "type": "%d" % size, "freed": True, "cells": [
                {"label": "", "value": "", "at": str(address), "size": size}]}
            del waiting[address]
            types.pop(address, None)
    progress = True
    while progress:
        progress = False
        for address in list(waiting):
            kind = step.targets.get(address) or types.get(address)
            if kind is None:
                continue
            size = waiting.pop(address)[1]
            types[address] = kind
            progress = True
            count = size // kind.sizeof
            if count == 0:
                box = {"name": "", "type": "%d" % size, "cells": [{"label": "", "value": "", "at": str(address), "size": size}]}
            else:
                shape = kind if count == 1 else kind.array(count - 1)
                box = step.box("", gdb.Value(address).cast(shape.pointer()).dereference())
            boxes[address] = box
    for address, block in waiting.items():
        boxes[address] = {"name": "", "type": "%d" % block[1], "cells": [
            {"label": "", "value": "", "at": str(address), "size": block[1]}]}
    return [boxes[b[0]] for b in blocks]


def called_from_program():
    """True inside a library function that the program is waiting for."""
    frame = gdb.newest_frame()
    if in_program(frame):
        return False
    while frame is not None and not in_program(frame):
        frame = frame.older()
    return frame is not None


def main():
    for setting in ("pagination off", "confirm off", "debuginfod enabled off", "print address off",
                    "disable-randomization on", "print repeats 0"):
        try:
            gdb.execute("set " + setting, to_string=True)
        except gdb.error:
            pass    # an older gdb without that setting
    # Only a crash stops the program; other signals are its own business.
    gdb.execute("handle all nostop noprint pass", to_string=True)
    gdb.execute("handle SIGINT nostop noprint pass", to_string=True)
    gdb.execute("handle SIGSEGV SIGABRT SIGFPE SIGBUS SIGILL stop print", to_string=True)
    stopped = {}
    gdb.events.stop.connect(lambda e: stopped.update(signal=getattr(e, "stop_signal", None)))
    gdb.events.exited.connect(lambda e: stopped.update(ended=True))
    gdb.execute("break main", to_string=True)
    gdb.execute("run < input > output", to_string=True)

    steps = []
    types = {}
    ended = "limit"
    while len(steps) < MAX_STEPS:
        if stopped.get("ended"):
            ended = "end"
            break
        frame = gdb.newest_frame()
        crashed = stopped.get("signal")
        while crashed and frame is not None and not in_program(frame):
            frame = frame.older()   # it stopped inside a library function
        if frame is None or not in_program(frame):
            ended = "end"           # main has returned
            break
        if crashed:
            if frame == gdb.newest_frame():
                steps.append(take_step(types))
            else:
                steps.append(dict(steps[-1]))
            steps[-1]["signal"] = crashed
            ended = "crash"
            break
        steps.append(take_step(types))
        before, line = frame, frame.find_sal().line
        gdb.execute("step", to_string=True)
        # Where the C library has debug symbols, step goes into printf too.
        while not stopped.get("ended") and not stopped.get("signal") and called_from_program():
            gdb.execute("finish", to_string=True)
            if stopped.get("ended") or stopped.get("signal"):
                break
            # The rest of a line with a call in it is not a step of its own.
            frame = gdb.newest_frame()
            where = frame.find_sal()
            if in_program(frame) and (frame.pc() != where.pc or (frame == before and where.line == line)):
                gdb.execute("step", to_string=True)
    # The last step shows everything that was printed.
    if ended != "crash" and steps:
        if gdb.selected_inferior().pid and ended == "end":
            gdb.execute("continue", to_string=True)
        steps.append(dict(steps[-1], output=open("output", encoding="utf-8", errors="replace").read()[-2000:]))
    with open("steps.json", "w", encoding="utf-8") as out:
        json.dump({"steps": steps, "ended": ended}, out)
    if gdb.selected_inferior().pid:
        gdb.execute("kill", to_string=True)


main()
