const int BUTTON = 2;           // the button goes between pin 2 and GND

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);  // HIGH when nobody presses it
}

bool pressed() {
  if (digitalRead(BUTTON) == HIGH) return false;
  delay(50);                      // real buttons bounce: look again
  return digitalRead(BUTTON) == LOW;
}

void loop() {
  Serial.println(pressed() ? "pressed" : "released");
  sim_set_external(BUTTON, LOW);  // PC only: your finger, for the next loop
}
