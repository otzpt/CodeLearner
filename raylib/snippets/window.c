#include <raylib.h>

int main(void)
{
    InitWindow(400, 300, "My game");
    SetTargetFPS(60);                       // 60 frames per second

    while (!WindowShouldClose()) {          // until the X, or Esc
        BeginDrawing();
        ClearBackground(RAYWHITE);          // rub out the last frame
        DrawText("Hello!", 20, 20, 30, DARKGRAY);  // text, x, y, size, colour
        EndDrawing();                       // now it is shown
    }

    CloseWindow();
    return 0;
}
// (0, 0) is the top left corner. x grows to the right, y grows down.
