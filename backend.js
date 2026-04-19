const mqtt = require("mqtt");
require("dotenv").config();

const client = mqtt.connect(process.env.MQTT_HOST, {
  username: process.env.MQTT_USER,
  password: process.env.MQTT_PASS,
  reconnectPeriod: 2000,
});

const TOPIC_SENSOR = "iot/sensor";
const TOPIC_COMMAND = "iot/command";

//subscribe to sensor (topic)
client.on("connect", () => {
  console.log("backend connected to hive");
  client.subscribe(TOPIC_SENSOR, (err) => {
    if (err) console.error("subscribe error:", err);
    else console.log(`subscribed to ${TOPIC_SENSOR}`);
  });
});

client.on("error", (err) => {
  console.error("mqtt error:", err.message);
});


//hive <- backend
//message from backend to hive
client.on("message", (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    console.log("sensor data:", data);

    let command = {
      led: data.sensor === 1 ? 1 : 0 // {led : 1} || {led : 0}
    };

    console.log("sending command:", command);

    client.publish(TOPIC_COMMAND, JSON.stringify(command), { qos: 1 });

  } catch (e) {
    console.error("JSON parse error:", e.message);
  }
});