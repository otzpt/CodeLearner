enum State { GREEN, YELLOW, RED };                 // names for 0, 1, 2
const char *NAMES[] = {"green", "yellow", "red"};
const unsigned long LASTS[] = {3000, 1000, 2000};  // how long each one is on

State state = RED;
unsigned long since = 0;            // when this state began

void setup() {
  Serial.begin(9600);
}

void loop() {
  if (millis() - since >= LASTS[state]) {          // its time is up
    state = state == RED ? GREEN : State(state + 1);
    since = millis();
    Serial.println(NAMES[state]);
  }
  delay(3000);            // PC only: stands in for the rest of the work
}
