const int SENSOR = A0;
const int LED = 9;              // a pin marked ~

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  sim_set_analog(0, 512);       // PC only: plays the sensor
}

void loop() {
  int raw = analogRead(SENSOR);           // 0 to 1023, for 0 to 5 volts
  float volts = raw * 5.0 / 1023;         // 5.0, or the decimals are lost
  int level = map(raw, 0, 1023, 0, 255);  // from one scale to another
  analogWrite(LED, level);                // brightness, 0 to 255
  Serial.print(raw);
  Serial.print(" ");
  Serial.print(volts);
  Serial.print(" V ");
  Serial.println(level);
}
