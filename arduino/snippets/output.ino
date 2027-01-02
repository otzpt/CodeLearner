const int LED = LED_BUILTIN;    // the board's own LED

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);         // without this the pin stays an input
}

void loop() {
  digitalWrite(LED, HIGH);      // 5 volts: on
  Serial.println("on");
  delay(500);
  digitalWrite(LED, LOW);       // 0 volts: off
  Serial.println("off");
  delay(500);
}
// LED of your own: pin -> resistor (220 ohm) -> long leg, short leg -> GND
