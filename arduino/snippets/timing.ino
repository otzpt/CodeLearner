const unsigned long INTERVAL = 1000;
unsigned long last = 0;   // when we last did something
bool on = false;

void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  // Write it as now - last: it stays right when millis() starts again at 0.
  if (millis() - last >= INTERVAL) {
    last = millis();
    on = !on;
    digitalWrite(LED_BUILTIN, on ? HIGH : LOW);
    Serial.println(on ? "on" : "off");
  }
  // Here you can read buttons: nothing is blocked.
  delay(1000);            // PC only: stands in for the rest of the work
}
