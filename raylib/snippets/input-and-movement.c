#include <raylib.h>

int main(void)
{
    InitWindow(400, 300, "Move");
    SetTargetFPS(60);
    float x = 200;
    const float speed = 200;                // pixels per second
    int clicks = 0;
    Rectangle button = {20, 20, 100, 40};

    while (!WindowShouldClose()) {
        // Time since the last frame: the same speed on any computer.
        float step = speed * GetFrameTime();
        if (IsKeyDown(KEY_RIGHT)) x += step;        // while it is held
        if (IsKeyDown(KEY_LEFT)) x -= step;
        if (IsKeyPressed(KEY_SPACE)) x = 200;       // once per press

        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)
            && CheckCollisionPointRec(GetMousePosition(), button)) {
            clicks++;
        }

        BeginDrawing();
        ClearBackground(RAYWHITE);
        DrawRectangleRec(button, LIGHTGRAY);
        DrawText(TextFormat("%d", clicks), 60, 30, 20, BLACK);  // like printf
        DrawCircle((int)x, 200, 20, RED);
        EndDrawing();
    }
    CloseWindow();
    return 0;
}
