#include <raylib.h>

int main(void)
{
    InitWindow(400, 300, "Catch");
    SetTargetFPS(60);
    Rectangle paddle = {150, 270, 100, 15};
    Vector2 ball = {200, 0};
    int score = 0;
    bool over = false;

    while (!WindowShouldClose()) {
        float time = GetFrameTime();
        if (!over) {
            // 1. keys
            if (IsKeyDown(KEY_RIGHT)) paddle.x += 300 * time;
            if (IsKeyDown(KEY_LEFT)) paddle.x -= 300 * time;
            // 2. move
            ball.y += 150 * time;
            // 3. what touches what
            if (CheckCollisionCircleRec(ball, 10, paddle)) {
                score++;
                ball = (Vector2){(float)GetRandomValue(20, 380), 0};
            }
            if (ball.y > 300) over = true;
        } else if (IsKeyPressed(KEY_ENTER)) {       // play again
            over = false;
            score = 0;
            ball.y = 0;
        }
        // 4. draw
        BeginDrawing();
        ClearBackground(RAYWHITE);
        DrawRectangleRec(paddle, DARKGRAY);
        DrawCircleV(ball, 10, RED);
        DrawText(TextFormat(over ? "Over: %d" : "%d", score), 10, 10, 20, BLACK);
        EndDrawing();
    }
    CloseWindow();
    return 0;
}
