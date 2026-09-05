/* ==========================================================================
   SAGAR RAMESH DHADKE - PORTFOLIO INTERACTIVITY & SIMULATION ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all interactive modules
  initParticleMesh();
  initTypingEffect();
  initEsp32Simulator();
  initProjectsFilterAndModal();
  initContactAndClipboard();
  initAudioSynthesizer();
  initScrollSpyAndNav();
});

/* ==========================================================================
   1. BACKGROUND PARTICLE & SENSOR MESH CANVAS
   ========================================================================== */
function initParticleMesh() {
  const canvas = document.getElementById('circuit-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height, particles;
  const mouse = { x: null, y: null, radius: 150 };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    createParticles();
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((width * height) / 16000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 2 + 1.2,
        baseAlpha: Math.random() * 0.4 + 0.2
      });
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  resize();

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 242, 254, ${p.baseAlpha})`;
      ctx.fill();

      // Connect near particles
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(0, 242, 254, ${0.15 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      // Mouse connection
      if (mouse.x !== null && mouse.y !== null) {
        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < mouse.radius) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(16, 185, 129, ${0.35 * (1 - mDist / mouse.radius)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   2. DYNAMIC TYPING EFFECT FOR HERO TITLE
   ========================================================================== */
function initTypingEffect() {
  const target = document.getElementById('hero-typing-role');
  if (!target) return;

  const roles = [
    'IoT & Embedded Systems Engineer',
    'Robotics Developer & Hardware Hacker',
    'ESP32 & Real-Time Automation Specialist',
    'IIT Patna CELESTA Double Podium Winner'
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typingSpeed = 70;

  function typeStep() {
    const current = roles[roleIdx];

    if (isDeleting) {
      target.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      typingSpeed = 35;
    } else {
      target.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      typingSpeed = 70;
    }

    if (!isDeleting && charIdx === current.length) {
      isDeleting = true;
      typingSpeed = 2200; // Pause at end of phrase
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      typingSpeed = 400; // Pause before typing new phrase
    }

    setTimeout(typeStep, typingSpeed);
  }

  typeStep();
}

/* ==========================================================================
   3. INTERACTIVE ESP32 TELEMETRY SIMULATOR
   ========================================================================== */
function initEsp32Simulator() {
  const tempSlider = document.getElementById('temp-slider');
  const tempVal = document.getElementById('temp-val');
  const humSlider = document.getElementById('hum-slider');
  const humVal = document.getElementById('hum-val');
  const soilSlider = document.getElementById('soil-slider');
  const soilVal = document.getElementById('soil-val');
  const gasSlider = document.getElementById('gas-slider');
  const gasVal = document.getElementById('gas-val');

  const clapBtn = document.getElementById('clap-trigger-btn');
  const ledToggle = document.getElementById('gpio-led-toggle');
  const buzzerToggle = document.getElementById('buzzer-toggle');

  const consoleOutput = document.getElementById('console-output');
  const txLed = document.getElementById('led-tx');
  const rxLed = document.getElementById('led-rx');
  const clearConsoleBtn = document.getElementById('clear-console-btn');

  let isBuiltinLedOn = false;
  let isBuzzerArmed = true;
  let simulatedClapActive = false;

  // Preset buttons
  const presetStandard = document.getElementById('preset-standard');
  const presetStorm = document.getElementById('preset-storm');
  const presetGasLeak = document.getElementById('preset-gas');

  function updateSensorsDisplay() {
    if (tempSlider && tempVal) tempVal.textContent = `${parseFloat(tempSlider.value).toFixed(1)} °C`;
    if (humSlider && humVal) humVal.textContent = `${humSlider.value} %`;
    if (soilSlider && soilVal) soilVal.textContent = `${soilSlider.value} %`;
    if (gasSlider && gasVal) {
      gasVal.textContent = `${gasSlider.value} PPM`;
      if (parseInt(gasSlider.value) > 450) {
        gasVal.style.color = 'var(--rose-core)';
        gasVal.style.borderColor = 'var(--rose-core)';
      } else {
        gasVal.style.color = 'var(--cyan-core)';
        gasVal.style.borderColor = 'rgba(0, 242, 254, 0.2)';
      }
    }
  }

  [tempSlider, humSlider, soilSlider, gasSlider].forEach(slider => {
    if (slider) {
      slider.addEventListener('input', () => {
        updateSensorsDisplay();
        logTelemetryInstant();
        playTechTone(440, 0.04);
      });
    }
  });

  if (presetStandard) {
    presetStandard.addEventListener('click', () => {
      tempSlider.value = 26.4;
      humSlider.value = 54;
      soilSlider.value = 65;
      gasSlider.value = 145;
      updateSensorsDisplay();
      appendLog('CONFIG', 'Sensor preset loaded: Standard Ambient Room conditions.');
    });
  }

  if (presetStorm) {
    presetStorm.addEventListener('click', () => {
      tempSlider.value = 18.2;
      humSlider.value = 92;
      soilSlider.value = 88;
      gasSlider.value = 110;
      updateSensorsDisplay();
      appendLog('WEATHER', 'High atmospheric moisture detected. Rain precipitation logic triggered.', 'log-warn');
    });
  }

  if (presetGasLeak) {
    presetGasLeak.addEventListener('click', () => {
      gasSlider.value = 820;
      updateSensorsDisplay();
      appendLog('MQ2_ALARM', 'CRITICAL: Combustible gas threshold exceeded! PPM > 800.', 'log-alarm');
      playAlarmTone();
    });
  }

  // Clap trigger
  if (clapBtn) {
    clapBtn.addEventListener('click', () => {
      simulatedClapActive = true;
      clapBtn.classList.add('active');
      appendLog('SOUND_INT', 'Acoustic spike registered: 84.6 dB (Clap waveform matched).', 'log-warn');
      playTechTone(880, 0.12);

      // Trigger relay action
      const relayFeedback = document.getElementById('sound-feedback-tag');
      if (relayFeedback) relayFeedback.textContent = 'RELAY: TRIGGERED (HIGH)';

      // Auto revert
      setTimeout(() => {
        simulatedClapActive = false;
        clapBtn.classList.remove('active');
        if (relayFeedback) relayFeedback.textContent = 'Acoustic Pulse (Clap)';
        appendLog('GPIO_18', 'Relay pulse finished. Normal cycle restored.');
      }, 1800);
    });
  }

  // GPIO LED toggle
  if (ledToggle) {
    ledToggle.addEventListener('click', () => {
      isBuiltinLedOn = !isBuiltinLedOn;
      ledToggle.classList.toggle('active', isBuiltinLedOn);
      appendLog('GPIO_02', `ESP32 Built-in LED state changed -> ${isBuiltinLedOn ? 'HIGH (ON)' : 'LOW (OFF)'}`);
      playTechTone(isBuiltinLedOn ? 650 : 320, 0.08);
    });
  }

  // Buzzer Toggle
  if (buzzerToggle) {
    buzzerToggle.addEventListener('click', () => {
      isBuzzerArmed = !isBuzzerArmed;
      buzzerToggle.classList.toggle('active', isBuzzerArmed);
      appendLog('PWM_BUZZER', `Safety Piezo Alarm armed -> ${isBuzzerArmed ? 'ENABLED' : 'MUTED'}`);
      playTechTone(isBuzzerArmed ? 720 : 250, 0.06);
    });
  }

  // Clear console
  if (clearConsoleBtn) {
    clearConsoleBtn.addEventListener('click', () => {
      if (consoleOutput) {
        consoleOutput.innerHTML = '';
        appendLog('BOOT', 'ESP32 Serial Monitor cleared. Ready at 115200 baud.');
      }
    });
  }

  function appendLog(tag, message, customClass = '') {
    if (!consoleOutput) return;

    // Flash TX / RX
    if (txLed) {
      txLed.classList.add('active-tx');
      setTimeout(() => txLed.classList.remove('active-tx'), 120);
    }
    if (rxLed) {
      rxLed.classList.add('active-rx');
      setTimeout(() => rxLed.classList.remove('active-rx'), 140);
    }

    const now = new Date();
    const timeStr = `[${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}.${String(Math.floor(now.getMilliseconds() / 10)).padStart(2, '0')}]`;

    const row = document.createElement('div');
    row.className = `log-entry ${customClass}`;
    row.innerHTML = `<span class="log-time">${timeStr}</span> <span class="log-tag">[${tag}]</span> <span class="log-data">${message}</span>`;

    consoleOutput.appendChild(row);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;

    // Keep console tidy (max 40 entries)
    while (consoleOutput.children.length > 40) {
      consoleOutput.removeChild(consoleOutput.children[0]);
    }
  }

  function logTelemetryInstant() {
    const t = tempSlider ? tempSlider.value : '26.4';
    const h = humSlider ? humSlider.value : '54';
    const s = soilSlider ? soilSlider.value : '65';
    const g = gasSlider ? gasSlider.value : '145';

    if (parseInt(g) > 450) {
      appendLog('MQTT_ALERT', `CRITICAL HAZARD: Smoke/Gas ${g} PPM | Temp: ${t}°C | Hum: ${h}%`, 'log-alarm');
    } else {
      appendLog('TELEMETRY', `T: ${t}°C | H: ${h}% | Soil: ${s}% | Gas: ${g} PPM | RSSI: -47dBm`);
    }
  }

  // Initial welcome logs
  setTimeout(() => appendLog('SYSTEM', 'ESP-WROOM-32 booting... Frequency: 240MHz Dual Core'), 300);
  setTimeout(() => appendLog('WIFI', 'Connected to AP "RJIT_LAB_IOT" (IP: 192.168.1.142)'), 800);
  setTimeout(() => appendLog('SENSORS', 'DHT22, Soil Probe, Sound Mic & MQ-2 calibrated OK'), 1400);
  setTimeout(() => logTelemetryInstant(), 2000);

  // Periodic simulated heartbeat (every 5 seconds)
  setInterval(() => {
    // Subtle jitter to simulate real ADC readings
    if (tempSlider && humSlider) {
      const jitter = (Math.random() - 0.5) * 0.2;
      const currentT = (parseFloat(tempSlider.value) + jitter).toFixed(1);
      const h = humSlider.value;
      const s = soilSlider ? soilSlider.value : '65';
      const g = gasSlider ? gasSlider.value : '145';
      appendLog('TELEMETRY', `T: ${currentT}°C | H: ${h}% | Soil: ${s}% | Gas: ${g} PPM | FreeHeap: 184KB`);
    }
  }, 6000);
}

/* ==========================================================================
   4. PROJECT FILTERING & DETAIL MODAL
   ========================================================================== */
const PROJECTS_DATA = {
  weather: {
    title: 'IoT Weather Station using ESP32',
    category: 'IoT & Sensors',
    badge: 'Hardware & Cloud',
    img: 'assets/weather_station.jpg',
    desc: 'An enterprise-grade, real-time microclimate monitoring station built with an ESP32 dual-core microcontroller. Measures ambient temperature, relative humidity, and soil moisture with high precision sensors. Wirelessly broadcasts sensor telemetry via MQTT and HTTP protocols to cloud dashboards for agricultural automation and environmental analytics.',
    specs: [
      { key: 'Microcontroller', val: 'ESP-WROOM-32 (32-bit Xtensa dual-core @ 240MHz)' },
      { key: 'Sensors Integrated', val: 'DHT22 (Temp & Humidity), Capacitive Soil Moisture v1.2, 0.96" I2C OLED' },
      { key: 'Protocol & Cloud', val: 'MQTT over TLS, HTTP REST API, ThingSpeak / Adafruit IO' },
      { key: 'Power Management', val: 'Deep-Sleep duty cycling (~15µA current in sleep mode) with solar trickle charging' }
    ],
    code: `// ESP32 Environmental Station Telemetry Loop
#include <WiFi.h>
#include <PubSubClient.h>
#include "DHTesp.h"

DHTesp dht;
const int SOIL_PIN = 34;

void publishTelemetry() {
  TempAndHumidity data = dht.getTempAndHumidity();
  int rawSoil = analogRead(SOIL_PIN);
  float soilPct = map(rawSoil, 3200, 1400, 0, 100);

  char payload[128];
  snprintf(payload, sizeof(payload), 
    "{\\"temp\\":%.1f,\\"humidity\\":%.1f,\\"soil\\":%.1f}",
    data.temperature, data.humidity, soilPct);

  client.publish("iot/rjit/weather/station1", payload);
  Serial.printf("Telemetry dispatched: %s\\n", payload);
}`
  },

  line_follower: {
    title: 'Autonomous Line Follower Robot',
    category: 'Embedded Systems & Robotics',
    badge: '2nd Prize @ IIT Patna CELESTA',
    img: 'assets/line_follower.jpg',
    desc: 'Award-winning high-speed autonomous competition racer developed for CELESTA at IIT Patna. Employs a custom 8-channel infrared sensor array to continuously track complex path curvature, acute angles, and line discontinuities. Incorporates high-speed discrete PID control loops for near-zero latency motor response and exceptional cornering agility.',
    specs: [
      { key: 'Achievement', val: 'Secured 2nd Prize at CELESTA, IIT Patna (2024)' },
      { key: 'Chassis & Drive', val: 'Custom CNC carbon-fiber chassis, twin high-RPM N20 micro metal gear motors' },
      { key: 'Sensor Array', val: '8x TCRT5000 optical reflectance sensors with analog multiplexing' },
      { key: 'Control Algorithm', val: 'Discrete Proportional-Integral-Derivative (PID) algorithm running at 250Hz' }
    ],
    code: `// High-Frequency Discrete PID Steering Loop
float Kp = 1.85, Ki = 0.02, Kd = 2.40;
int lastError = 0, integral = 0;

void loop() {
  int position = readQTRSensors();
  int error = position - 3500; // Center position
  
  integral += error;
  int derivative = error - lastError;
  int motorSpeedAdjustment = (Kp * error) + (Ki * integral) + (Kd * derivative);
  lastError = error;

  setMotorPWM(BASE_SPEED + motorSpeedAdjustment, BASE_SPEED - motorSpeedAdjustment);
}`
  },

  rc_boat: {
    title: 'High-Performance Remote Controlled RC Boat',
    category: 'Robotics & Control Systems',
    badge: '3rd Prize @ IIT Patna CELESTA',
    img: 'assets/rc_boat.jpg',
    desc: 'Award-winning aquatic competition vehicle designed and fabricated for high-speed navigation at CELESTA, IIT Patna. Features a custom aerodynamic fiberglass catamaran hull, high-efficiency twin brushless motor propulsion, and precise rudder servo navigation with digital radio frequency control.',
    specs: [
      { key: 'Achievement', val: 'Secured 3rd Prize at CELESTA, IIT Patna (2024)' },
      { key: 'Propulsion', val: 'Twin 2845 Brushless 3100KV water-cooled motors with 40A Marine ESCs' },
      { key: 'Hull Architecture', val: 'Hydrodynamic stepped catamaran design with low drag coefficient' },
      { key: 'Telemetry & Control', val: '2.4GHz FHSS radio frequency transceiver with failsafe auto-throttle kill' }
    ],
    code: `// Marine Propulsion & Rudder Trim Controller
#include <Servo.h>

Servo rudderServo;
const int ESC_THROTTLE_PIN = 9;

void updateMarineDynamics(int throttleSignal, int steeringAngle) {
  // Constrain rudder travel to prevent hydrodynamic cavitation
  int constrainedAngle = constrain(map(steeringAngle, 1000, 2000, 45, 135), 45, 135);
  rudderServo.write(constrainedAngle);

  // Apply differential thrust compensation on sharp high-speed maneuvers
  analogWrite(ESC_THROTTLE_PIN, map(throttleSignal, 1000, 2000, 0, 255));
}`
  },

  uav_drone: {
    title: 'Customized Aerial UAV Drone',
    category: 'Robotics & Avionics',
    badge: 'Flight Tested',
    img: 'assets/uav_drone.jpg',
    desc: 'Custom-engineered quadcopter Unmanned Aerial Vehicle engineered for stable flight performance, payload carrying, and telemetry streaming. Features carbon fiber structural rigidity, multi-axis IMU gyro stabilization, electronic speed controllers, and remote flight telemetry integration.',
    specs: [
      { key: 'Frame Geometry', val: '220mm carbon-fiber X-quad configuration with vibration isolation' },
      { key: 'Flight Controller', val: 'F405 STM32 processor running real-time Kalman filter attitude estimation' },
      { key: 'Sensors', val: 'MPU6000 6-axis Gyro/Accelerometer, BMP280 Barometer altitude hold' },
      { key: 'Power System', val: '4S 1500mAh 100C LiPo battery with dynamic low-voltage telemetry cutoffs' }
    ],
    code: `// UAV Telemetry Packet Formatting
struct FlightTelemetry {
  float roll, pitch, yaw;
  float baroAltitude;
  float batteryVoltage;
  uint8_t armedStatus;
};

void streamAvionicsPacket() {
  FlightTelemetry telem;
  telem.roll = imu.getRoll();
  telem.pitch = imu.getPitch();
  telem.baroAltitude = baro.getAltitude();
  telem.batteryVoltage = analogRead(VBAT_PIN) * VOLTAGE_DIVIDER;

  TelemetrySerial.write((uint8_t*)&telem, sizeof(telem));
}`
  },

  sound_detector: {
    title: 'Real-Time Sound Detection & Automation',
    category: 'IoT & Embedded Systems',
    badge: 'ESP32 Automation',
    img: 'assets/sound_detector.jpg',
    desc: 'An embedded acoustic signal processing system using the ESP32. Analyzes microphone amplitude pulses in real-time, executing pattern recognition to filter accidental noises from intentional claps. Directly switches 220V household appliances via isolated optical relay modules.',
    specs: [
      { key: 'Core Controller', val: 'ESP32 with Hardware Interrupts on GPIO pins' },
      { key: 'Acoustic Module', val: 'High-sensitivity electret microphone module with onboard LM393 comparator' },
      { key: 'Safety & Actuation', val: 'Optocoupler-isolated 10A 250VAC mechanical relay module' },
      { key: 'Automation Logic', val: 'Double-clap detection window with debounced acoustic interval timing' }
    ],
    code: `// Acoustic Interrupt & Debounce Logic
volatile unsigned long lastSoundTime = 0;
volatile int clapCount = 0;

void IRAM_ATTR soundISR() {
  unsigned long now = millis();
  if (now - lastSoundTime > 120 && now - lastSoundTime < 600) {
    clapCount++;
  } else if (now - lastSoundTime >= 600) {
    clapCount = 1;
  }
  lastSoundTime = now;
}

void setup() {
  attachInterrupt(digitalPinToInterrupt(MIC_PIN), soundISR, RISING);
}`
  },

  gas_detector: {
    title: 'IoT Gas & Smoke Safety Monitoring System',
    category: 'IoT & Embedded Systems',
    badge: 'Life Safety Tech',
    img: 'assets/gas_detector.jpg',
    desc: 'An automated industrial and home hazard detection system. Employs MQ electrochemical gas sensors to monitor concentrations of LPG, smoke, methane, and alcohol. Features multi-level auditory buzzers, OLED status readouts, and immediate cloud alert dispatch via Wi-Fi.',
    specs: [
      { key: 'Sensors', val: 'MQ-2 Gas / Smoke detector with pre-heated tin dioxide sensitive layer' },
      { key: 'Alert Mechanism', val: 'Active 85dB piezoelectric buzzer + dual status LEDs + push alert webhook' },
      { key: 'Calibration', val: 'Logarithmic curve calculation converting raw 12-bit ADC to PPM values' },
      { key: 'Networking', val: 'ESP32 Wi-Fi HTTP client sending instant Telegram / SMS safety alerts' }
    ],
    code: `// Gas Concentration Calculation (PPM)
float calculateGasPPM(int adcValue) {
  float sensorVoltage = (adcValue / 4095.0) * 3.3;
  float sensorResistance = ((3.3 - sensorVoltage) / sensorVoltage) * RL_VALUE;
  float ratio = sensorResistance / Ro_CleanAir;

  // Logarithmic approximation for LPG/Smoke PPM curve
  float ppm = pow(10, ((log10(ratio) - 0.45) / -0.38));
  return ppm;
}`
  }
};

function initProjectsFilterAndModal() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  // Filter functionality
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'translateY(0)'; }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          setTimeout(() => { card.style.display = 'none'; }, 250);
        }
      });
      playTechTone(520, 0.05);
    });
  });

  // Modal elements
  const modalOverlay = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalTitle = document.getElementById('modal-title');
  const modalBadge = document.getElementById('modal-badge');
  const modalImg = document.getElementById('modal-img');
  const modalDesc = document.getElementById('modal-desc');
  const modalSpecsTable = document.getElementById('modal-specs-body');
  const modalCode = document.getElementById('modal-code-block');

  function openProjectModal(key) {
    const data = PROJECTS_DATA[key];
    if (!data || !modalOverlay) return;

    if (modalTitle) modalTitle.textContent = data.title;
    if (modalBadge) modalBadge.textContent = data.badge;
    if (modalImg) modalImg.src = data.img;
    if (modalDesc) modalDesc.textContent = data.desc;
    if (modalCode) modalCode.textContent = data.code;

    if (modalSpecsTable) {
      modalSpecsTable.innerHTML = '';
      data.specs.forEach(spec => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<th>${spec.key}</th><td>${spec.val}</td>`;
        modalSpecsTable.appendChild(tr);
      });
    }

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    playTechTone(600, 0.08);
  }

  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Open modal triggers
  document.querySelectorAll('[data-open-modal]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const projectKey = trigger.getAttribute('data-open-modal');
      openProjectModal(projectKey);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

/* ==========================================================================
   5. CONTACT ACTIONS & CLIPBOARD NOTIFICATIONS
   ========================================================================== */
function initContactAndClipboard() {
  const toast = document.getElementById('toast-notice');
  const toastMsg = document.getElementById('toast-message');

  function showToast(message) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.classList.add('show');
    playTechTone(750, 0.08);

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  // Copy Buttons
  document.querySelectorAll('[data-copy-target]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const textToCopy = btn.getAttribute('data-copy-target');
      navigator.clipboard.writeText(textToCopy).then(() => {
        showToast(`Copied to clipboard: ${textToCopy}`);
      }).catch(() => {
        showToast(`Selected: ${textToCopy}`);
      });
    });
  });

  // Contact Form (Real Email Dispatch via FormSubmit API)
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const sendBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = sendBtn.innerHTML;

      const nameInput = document.getElementById('contact-name');
      const emailInput = document.getElementById('contact-email');
      const subjectInput = document.getElementById('contact-subject');
      const messageInput = document.getElementById('contact-message');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const subject = subjectInput ? subjectInput.value.trim() : 'Portfolio Inquiry';
      const message = messageInput ? messageInput.value.trim() : '';

      if (!name || !email || !message) {
        showToast("Please fill in all required fields.");
        return;
      }

      sendBtn.innerHTML = `<span>Transmitting Signal... ⚡</span>`;
      sendBtn.disabled = true;
      playTechTone(500, 0.1);

      try {
        const payload = {
          name: name,
          email: email,
          _subject: `[Portfolio Signal] ${subject} - from ${name}`,
          message: message,
          _captcha: "false"
        };

        const response = await fetch('https://formsubmit.co/ajax/sagardhadke33@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          showToast("Transmission Delivered! Your message was sent directly to Sagar's inbox.");
          contactForm.reset();
          sendBtn.innerHTML = `<span>Transmission Complete ✓</span>`;
          playTechTone(850, 0.15);
        } else {
          throw new Error("FormSubmit server returned error");
        }
      } catch (err) {
        console.warn("Direct API dispatch failed, opening mailto fallback:", err);
        // Mailto fallback
        const mailtoUri = `mailto:sagardhadke33@gmail.com?subject=${encodeURIComponent('[Portfolio] ' + subject)}&body=${encodeURIComponent('From: ' + name + ' (' + email + ')\n\n' + message)}`;
        window.location.href = mailtoUri;
        showToast("Opening email client to deliver your transmission...");
        sendBtn.innerHTML = `<span>Sent via Email Client ✓</span>`;
      } finally {
        sendBtn.disabled = false;
        setTimeout(() => {
          sendBtn.innerHTML = originalText;
        }, 4000);
      }
    });
  }
}

/* ==========================================================================
   6. OPTIONAL WEB AUDIO SYNTHESIZER (CYBER SOUND FX)
   ========================================================================== */
let audioCtx = null;
let isSfxEnabled = true;

function initAudioSynthesizer() {
  const sfxToggleBtn = document.getElementById('sfx-toggle');
  if (!sfxToggleBtn) return;

  sfxToggleBtn.addEventListener('click', () => {
    isSfxEnabled = !isSfxEnabled;
    sfxToggleBtn.classList.toggle('active', isSfxEnabled);
    sfxToggleBtn.innerHTML = isSfxEnabled 
      ? `<span class="sfx-icon">🔊</span> SFX: ON` 
      : `<span class="sfx-icon">🔇</span> SFX: OFF`;

    if (isSfxEnabled) {
      playTechTone(800, 0.05);
    }
  });
}

function playTechTone(freq, duration = 0.05) {
  if (!isSfxEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Audio context may be restricted by browser policy before first gesture
  }
}

function playAlarmTone() {
  if (!isSfxEnabled) return;
  playTechTone(920, 0.15);
  setTimeout(() => playTechTone(1100, 0.2), 160);
}

/* ==========================================================================
   7. SCROLL SPY & NAVBAR STYLING
   ========================================================================== */
function initScrollSpyAndNav() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;

    // Navbar blur background increase
    if (navbar) {
      if (scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Scrollspy active section
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });

  // Mobile menu toggle
  const mobileBtn = document.getElementById('mobile-nav-btn');
  const navLinksContainer = document.querySelector('.nav-links');
  if (mobileBtn && navLinksContainer) {
    mobileBtn.addEventListener('click', () => {
      const isVisible = navLinksContainer.style.display === 'flex';
      navLinksContainer.style.display = isVisible ? 'none' : 'flex';
      navLinksContainer.style.flexDirection = 'column';
      navLinksContainer.style.position = 'absolute';
      navLinksContainer.style.top = '72px';
      navLinksContainer.style.left = '0';
      navLinksContainer.style.width = '100%';
      navLinksContainer.style.background = 'rgba(6, 10, 20, 0.98)';
      navLinksContainer.style.padding = '20px';
      navLinksContainer.style.borderBottom = '1px solid var(--border-subtle)';
    });

    // Close mobile nav when clicking any link
    navLinks.forEach(l => {
      l.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          navLinksContainer.style.display = 'none';
        }
      });
    });
  }
}
