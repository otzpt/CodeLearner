void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  if (Serial.available() > 0) {                     // did anything arrive?
    String command = Serial.readStringUntil('\n');  // one line
    command.trim();                                 // without spaces and \r
    if (command == "on") {
      digitalWrite(LED_BUILTIN, HIGH);
      Serial.println("LED on");
    } else if (command == "off") {
      digitalWrite(LED_BUILTIN, LOW);
      Serial.println("LED off");
    } else {
      Serial.println("unknown command");
    }
  }
}
// For a number: int n = Serial.parseInt();
