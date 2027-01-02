# The GUI. Needs GTK 4.6 or later (libgtk-4-dev, or gtk4 on Arch).
#
#   make          builds ./codelearner-gui
#   make run      builds and runs
#   make check    runs the tests for src/highlight.c
#   make clean    removes build output

CC      = cc
CFLAGS  = -std=gnu11 -Wall -Wextra -O2 -g
# Newer functions fail to compile, so a build here also runs on GTK 4.6.
GTK     = $(shell pkg-config --cflags gtk4 fontconfig) -DGDK_VERSION_MIN_REQUIRED=GDK_VERSION_4_6 -DGDK_VERSION_MAX_ALLOWED=GDK_VERSION_4_6
LIBS    = $(shell pkg-config --libs gtk4 fontconfig) -lm
TARGET  = codelearner-gui
SOURCES = $(wildcard src/*.c)
OBJECTS = $(SOURCES:.c=.o)

$(TARGET): $(OBJECTS)
	$(CC) $(CFLAGS) -o $@ $(OBJECTS) $(LIBS)

src/%.o: src/%.c src/app.h
	$(CC) $(CFLAGS) $(GTK) -c $< -o $@

run: $(TARGET)
	./$(TARGET)

check: test_highlight.c src/highlight.c src/app.h
	$(CC) $(CFLAGS) $(GTK) -o test_highlight test_highlight.c src/highlight.c $(LIBS)
	./test_highlight

clean:
	rm -f $(OBJECTS) $(TARGET) test_highlight

.PHONY: run check clean
