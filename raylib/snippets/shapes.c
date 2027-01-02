#include <raylib.h>

int main(void)
{
    InitWindow(400, 300, "Shapes");
    SetTargetFPS(60);
    Color glass = {0, 120, 255, 128};       // red, green, blue, opacity

    while (!WindowShouldClose()) {
        BeginDrawing();
        ClearBackground(RAYWHITE);
        DrawRectangle(40, 40, 120, 80, ORANGE);  // x, y, width, height
        DrawCircle(160, 120, 50, glass);         // the centre, the radius
        DrawLine(0, 200, 400, 200, BLACK);       // from, to
        // The points go counter-clockwise, or nothing shows.
        DrawTriangle((Vector2){300, 100}, (Vector2){260, 180},
                     (Vector2){340, 180}, GREEN);
        EndDrawing();                       // what came later is on top
    }
    CloseWindow();
    return 0;
}
