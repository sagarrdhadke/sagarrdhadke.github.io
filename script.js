/* ==========================================================================
   SAGAR RAMESH DHADKE - CYBER-PHYSICAL ENGINE & TELEMETRY DASHBOARD
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initParticleMesh();
  initTypingEffect();
  initTelemetryLab();
  initProjectsFilterAndModal();
  initSpatialShowcase();
  initResumeModal();
  initContactAndClipboard();
  initScrollSpyAndNav();
});

/* ==========================================================================
   1. CYBER PARTICLE MESH BACKGROUND
   ========================================================================== */
function initParticleMesh() {
  const canvas = document.getElementById('circuit-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height, particles;
  const mouse = { x: null, y: null, radius: 140 };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    createParticles();
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((width * height) / 18000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 1.8 + 1,
        baseAlpha: Math.random() * 0.35 + 0.15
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

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(129, 140, 248, ${p.baseAlpha * 0.75})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(99, 102, 241, ${0.11 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      if (mouse.x !== null && mouse.y !== null) {
        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < mouse.radius) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(16, 185, 129, ${0.3 * (1 - mDist / mouse.radius)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   2. DYNAMIC TYPING TITLE EFFECT
   ========================================================================== */
function initTypingEffect() {
  const target = document.getElementById('hero-typing-role');
  if (!target) return;

  const roles = [
    'IoT & Embedded Systems Engineer',
    'Hardware-Software Co-Design Specialist',
    'Robotics Developer & Circuit Designer',
    'IIT Patna CELESTA Double Podium Medalist'
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let speed = 65;

  function typeStep() {
    const current = roles[roleIdx];

    if (isDeleting) {
      target.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      speed = 30;
    } else {
      target.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      speed = 65;
    }

    if (!isDeleting && charIdx === current.length) {
      isDeleting = true;
      speed = 2200;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      speed = 350;
    }

    setTimeout(typeStep, speed);
  }

  typeStep();
}

/* ==========================================================================
   3. ENHANCED ESP32 TELEMETRY & PHOSPHOR OSCILLOSCOPE LAB
   ========================================================================== */
function initTelemetryLab() {
  const graphCanvas = document.getElementById('telemetry-canvas');
  
  // Sliders
  const tempSlider = document.getElementById('temp-slider');
  const humSlider = document.getElementById('hum-slider');
  const soilSlider = document.getElementById('soil-slider');
  const gasSlider = document.getElementById('gas-slider');

  // Gauge Elements
  const gaugeTempFill = document.getElementById('gauge-temp-fill');
  const gaugeHumFill = document.getElementById('gauge-hum-fill');
  const gaugeSoilFill = document.getElementById('gauge-soil-fill');
  const gaugeGasFill = document.getElementById('gauge-gas-fill');

  const gaugeTempText = document.getElementById('gauge-temp-val');
  const gaugeHumText = document.getElementById('gauge-hum-val');
  const gaugeSoilText = document.getElementById('gauge-soil-val');
  const gaugeGasText = document.getElementById('gauge-gas-val');

  // Actuators
  const clapBtn = document.getElementById('actuator-clap');
  const ledToggle = document.getElementById('actuator-led');
  const consoleOutput = document.getElementById('console-output');
  const clearBtn = document.getElementById('clear-console-btn');

  let isLedOn = false;
  const CIRCUMFERENCE = 176; // 2 * pi * 28

  // Real-time graph history buffers
  const maxPoints = 50;
  const tempData = new Array(maxPoints).fill(26.4);
  const humData = new Array(maxPoints).fill(54);
  const gasData = new Array(maxPoints).fill(145);

  let gCtx = null;
  if (graphCanvas) {
    gCtx = graphCanvas.getContext('2d');
    graphCanvas.width = graphCanvas.offsetWidth || 520;
    graphCanvas.height = 120;
  }

  function drawOscilloscope() {
    if (!gCtx || !graphCanvas) return;
    const w = graphCanvas.width = graphCanvas.offsetWidth;
    const h = graphCanvas.height = 120;

    gCtx.clearRect(0, 0, w, h);

    // Graticule Grid Lines
    gCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    gCtx.lineWidth = 1;
    for (let y = 15; y < h; y += 22) {
      gCtx.beginPath();
      gCtx.moveTo(0, y);
      gCtx.lineTo(w, y);
      gCtx.stroke();
    }
    for (let x = 20; x < w; x += 40) {
      gCtx.beginPath();
      gCtx.moveTo(x, 0);
      gCtx.lineTo(x, h);
      gCtx.stroke();
    }

    function renderSignal(data, color, minVal, maxVal, glowColor) {
      gCtx.beginPath();
      gCtx.strokeStyle = color;
      gCtx.lineWidth = 2;
      gCtx.shadowColor = glowColor;
      gCtx.shadowBlur = 8;

      const step = w / (maxPoints - 1);
      for (let i = 0; i < data.length; i++) {
        const normalized = (data[i] - minVal) / (maxVal - minVal);
        const y = h - (normalized * (h - 24) + 12);
        const x = i * step;
        if (i === 0) gCtx.moveTo(x, y);
        else gCtx.lineTo(x, y);
      }
      gCtx.stroke();
      gCtx.shadowBlur = 0; // reset
    }

    renderSignal(tempData, '#818cf8', 10, 55, 'rgba(129, 140, 248, 0.5)');
    renderSignal(humData, '#10b981', 15, 100, 'rgba(16, 185, 129, 0.45)');
    renderSignal(gasData, '#f59e0b', 0, 1000, 'rgba(245, 158, 11, 0.45)');
  }

  function updateGauges() {
    const t = parseFloat(tempSlider ? tempSlider.value : 26.4);
    const h = parseInt(humSlider ? humSlider.value : 54);
    const s = parseInt(soilSlider ? soilSlider.value : 65);
    const g = parseInt(gasSlider ? gasSlider.value : 145);

    // Temperature (15 to 50)
    const tPct = Math.min(Math.max((t - 15) / (50 - 15), 0), 1);
    if (gaugeTempFill) gaugeTempFill.style.strokeDashoffset = CIRCUMFERENCE - (tPct * CIRCUMFERENCE);
    if (gaugeTempText) gaugeTempText.textContent = `${t.toFixed(1)}°C`;

    // Humidity (20 to 100)
    const hPct = Math.min(Math.max((h - 20) / (100 - 20), 0), 1);
    if (gaugeHumFill) gaugeHumFill.style.strokeDashoffset = CIRCUMFERENCE - (hPct * CIRCUMFERENCE);
    if (gaugeHumText) gaugeHumText.textContent = `${h}%`;

    // Soil (0 to 100)
    const sPct = Math.min(Math.max(s / 100, 0), 1);
    if (gaugeSoilFill) gaugeSoilFill.style.strokeDashoffset = CIRCUMFERENCE - (sPct * CIRCUMFERENCE);
    if (gaugeSoilText) gaugeSoilText.textContent = `${s}%`;

    // Gas (50 to 1000)
    const gPct = Math.min(Math.max((g - 50) / (1000 - 50), 0), 1);
    if (gaugeGasFill) {
      gaugeGasFill.style.strokeDashoffset = CIRCUMFERENCE - (gPct * CIRCUMFERENCE);
      if (g > 400) {
        gaugeGasFill.style.stroke = 'var(--neon-rose)';
      } else {
        gaugeGasFill.style.stroke = 'var(--neon-amber)';
      }
    }
    if (gaugeGasText) {
      gaugeGasText.textContent = `${g}PPM`;
      gaugeGasText.style.color = g > 400 ? 'var(--neon-rose)' : '#fff';
    }
  }

  [tempSlider, humSlider, soilSlider, gasSlider].forEach(slider => {
    if (slider) {
      slider.addEventListener('input', () => {
        updateGauges();
      });
    }
  });

  // Presets
  const presetNominal = document.getElementById('preset-nominal');
  const presetStorm = document.getElementById('preset-storm');
  const presetGas = document.getElementById('preset-gas');

  if (presetNominal) {
    presetNominal.addEventListener('click', () => {
      tempSlider.value = 26.0;
      humSlider.value = 52;
      soilSlider.value = 65;
      gasSlider.value = 140;
      updateGauges();
      appendLog('SYS_CONFIG', 'Preset loaded: Nominal Lab Ambient Profile');
    });
  }

  if (presetStorm) {
    presetStorm.addEventListener('click', () => {
      tempSlider.value = 19.4;
      humSlider.value = 94;
      soilSlider.value = 88;
      gasSlider.value = 115;
      updateGauges();
      appendLog('ENV_ALERT', 'Precipitation threshold met. Storm duty-cycle active.', 'log-warn');
    });
  }

  if (presetGas) {
    presetGas.addEventListener('click', () => {
      gasSlider.value = 780;
      updateGauges();
      appendLog('HAZARD_MQ2', 'CRITICAL: Combustible gas detected (>750 PPM)! Audible alarm active.', 'log-alarm');
    });
  }

  // Actuator: Clap trigger
  if (clapBtn) {
    clapBtn.addEventListener('click', () => {
      clapBtn.classList.add('active');
      appendLog('INT_SOUND', 'Acoustic waveform matched: 86.4 dB. Relay state pulsed HIGH.', 'log-warn');
      setTimeout(() => {
        clapBtn.classList.remove('active');
      }, 1500);
    });
  }

  // Actuator: GPIO 2 LED
  if (ledToggle) {
    ledToggle.addEventListener('click', () => {
      isLedOn = !isLedOn;
      ledToggle.classList.toggle('active', isLedOn);
      appendLog('GPIO_02', `Builtin LED state changed -> ${isLedOn ? 'HIGH (ON)' : 'LOW (OFF)'}`);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (consoleOutput) {
        consoleOutput.innerHTML = '';
        appendLog('BOOT', 'ESP32 Serial Monitor initialized @ 115200 8-N-1');
      }
    });
  }

  function appendLog(tag, message, customClass = '') {
    if (!consoleOutput) return;

    const now = new Date();
    const timeStr = `[${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}]`;

    const row = document.createElement('div');
    row.className = `log-entry ${customClass}`;
    row.innerHTML = `<span class="log-time">${timeStr}</span> <span class="log-tag">[${tag}]</span> <span>${message}</span>`;

    consoleOutput.appendChild(row);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;

    while (consoleOutput.children.length > 35) {
      consoleOutput.removeChild(consoleOutput.children[0]);
    }
  }

  // Periodic wave buffer update
  setInterval(() => {
    const t = parseFloat(tempSlider ? tempSlider.value : 26.4) + (Math.random() - 0.5) * 0.4;
    const h = parseInt(humSlider ? humSlider.value : 54) + Math.floor((Math.random() - 0.5) * 2);
    const g = parseInt(gasSlider ? gasSlider.value : 145);

    tempData.shift();
    tempData.push(t);

    humData.shift();
    humData.push(h);

    gasData.shift();
    gasData.push(g);

    drawOscilloscope();
  }, 350);

  updateGauges();

  // Initial logs
  setTimeout(() => appendLog('SYSTEM', 'ESP-WROOM-32 booting... Frequency: 240MHz Dual-Core Xtensa'), 200);
  setTimeout(() => appendLog('WIFI', 'Connected to AP "RJIT_CYBER_LAB" (RSSI: -44dBm)'), 700);
  setTimeout(() => appendLog('SENSORS', 'DHT22, Soil Probe, Sound Mic & MQ-2 calibrated OK'), 1200);
  setTimeout(() => appendLog('TELEMETRY', 'T: 26.4°C | H: 54% | Soil: 65% | Gas: 145 PPM | FreeHeap: 184KB'), 1800);

  // Periodic heartbeat
  setInterval(() => {
    if (tempSlider && humSlider && gasSlider) {
      const t = parseFloat(tempSlider.value).toFixed(1);
      const h = humSlider.value;
      const s = soilSlider ? soilSlider.value : 65;
      const g = gasSlider.value;
      appendLog('TELEMETRY', `T: ${t}°C | H: ${h}% | Soil: ${s}% | Gas: ${g} PPM | FreeHeap: 182KB`);
    }
  }, 7000);
}

/* ==========================================================================
   4. PROJECT CASE STUDIES & MODAL DEEP-DIVE
   ========================================================================== */
const PROJECTS_DATA = {
  weather: {
    title: 'IoT Environmental & Weather Station',
    category: 'IoT & Remote Sensing',
    badge: 'Hardware & Cloud',
    img: 'assets/weather_station.jpg',
    desc: 'An industrial-grade microclimate monitoring station architected around an ESP32 dual-core SoC. Accurately samples ambient temperature, relative humidity, and soil moisture levels. Employs lightweight MQTT over TLS and HTTP REST endpoints for remote telemetry logging to cloud analytics dashboards.',
    specs: [
      { key: 'Core Architecture', val: 'ESP-WROOM-32 (32-bit Xtensa dual-core @ 240MHz)' },
      { key: 'Sensors Integrated', val: 'DHT22 High-Precision Sensor, Capacitive Soil Moisture v1.2, 0.96" I2C OLED' },
      { key: 'Protocols', val: 'MQTT over TLS, HTTP REST API, ThingSpeak Cloud Integration' },
      { key: 'Power Management', val: 'Deep-Sleep Duty Cycle (~15µA current consumption in sleep mode)' }
    ],
    code: `// Real-Time Sensor Telemetry Loop (ESP32)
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
    "{\\"temperature\\":%.1f,\\"humidity\\":%.1f,\\"soil_moisture\\":%.1f}",
    data.temperature, data.humidity, soilPct);

  client.publish("rjit/iot/weather/node01", payload);
  Serial.printf("[MQTT_TX] %s\\n", payload);
}`
  },

  line_follower: {
    title: 'High-Speed Autonomous Line Follower Robot',
    category: 'Autonomous Robotics & Embedded Systems',
    badge: '🥈 2nd Prize @ CELESTA, IIT Patna (2024)',
    img: 'assets/line_follower.jpg',
    desc: 'Podium-winning autonomous competition racer developed for CELESTA at IIT Patna. Combines an 8-channel infrared reflectance optical array with discrete high-speed PID control loops (250Hz) to achieve millisecond-level steering responses across complex track geometries and acute corner angles.',
    specs: [
      { key: 'Achievement', val: 'Secured 2nd Prize at CELESTA, IIT Patna (2024)' },
      { key: 'Drive System', val: 'Dual high-RPM N20 micro metal gear motors with CNC chassis' },
      { key: 'Sensor Array', val: '8x TCRT5000 IR reflectance sensors with analog multiplexing' },
      { key: 'Control Algorithm', val: 'High-frequency discrete PID loop executing at 250Hz' }
    ],
    code: `// High-Frequency Discrete PID Navigation Loop
float Kp = 1.85, Ki = 0.02, Kd = 2.40;
int lastError = 0, integral = 0;

void loop() {
  int position = readQTRSensors();
  int error = position - 3500; // Calibrated Center
  
  integral += error;
  int derivative = error - lastError;
  int correction = (Kp * error) + (Ki * integral) + (Kd * derivative);
  lastError = error;

  setMotorSpeeds(BASE_SPEED + correction, BASE_SPEED - correction);
}`
  },

  rc_boat: {
    title: 'High-Performance Remote-Controlled RC Boat',
    category: 'Marine Robotics & Control Systems',
    badge: '🥉 3rd Prize @ CELESTA, IIT Patna (2024)',
    img: 'assets/rc_boat.jpg',
    desc: 'Award-winning marine competition vehicle engineered for high-speed stability and precision aquatic navigation at CELESTA, IIT Patna. Features an aerodynamic stepped catamaran hull, high-efficiency twin water-cooled brushless motors, and precision servo-actuated rudder dynamics.',
    specs: [
      { key: 'Achievement', val: 'Secured 3rd Prize at CELESTA, IIT Patna (2024)' },
      { key: 'Propulsion', val: 'Twin 2845 Brushless 3100KV water-cooled motors with 40A Marine ESCs' },
      { key: 'Hull Design', val: 'Aerodynamic stepped fiberglass catamaran hull with low drag index' },
      { key: 'Radio Telemetry', val: '2.4GHz FHSS radio frequency transceiver with failsafe throttle kill' }
    ],
    code: `// Marine Propulsion & Rudder Trim Controller
#include <Servo.h>

Servo rudderServo;
const int ESC_PIN = 9;

void updateMarineDynamics(int throttle, int steering) {
  int rudderAngle = constrain(map(steering, 1000, 2000, 45, 135), 45, 135);
  rudderServo.write(rudderAngle);

  // Apply differential thrust compensation on sharp high-speed maneuvers
  analogWrite(ESC_PIN, map(throttle, 1000, 2000, 0, 255));
}`
  },

  uav_drone: {
    title: 'Customized Multirotor UAV Drone',
    category: 'Avionics & Aerial Robotics',
    badge: 'Flight Tested',
    img: 'assets/uav_drone.jpg',
    desc: 'Custom-engineered quadcopter Unmanned Aerial Vehicle engineered for stable flight performance, avionics telemetry streaming, and payload carrying. Features a 220mm carbon fiber frame, multi-axis IMU gyro stabilization with Kalman filtering, and electronic speed controllers.',
    specs: [
      { key: 'Frame Geometry', val: '220mm carbon-fiber X-quad configuration with vibration isolation' },
      { key: 'Flight Controller', val: 'F405 STM32 processor running real-time attitude estimation' },
      { key: 'Sensors', val: 'MPU6000 6-axis Gyro/Accelerometer, BMP280 Barometer altitude hold' },
      { key: 'Power Subsystem', val: '4S 1500mAh 100C LiPo battery with dynamic low-voltage cutoff' }
    ],
    code: `// UAV Telemetry Packet Struct
struct FlightTelemetry {
  float roll, pitch, yaw;
  float altitude;
  float batteryVoltage;
};

void streamAvionics() {
  FlightTelemetry telem;
  telem.roll = imu.getRoll();
  telem.pitch = imu.getPitch();
  telem.altitude = baro.getAltitude();
  telem.batteryVoltage = analogRead(VBAT_PIN) * VOLTAGE_DIVIDER;

  SerialTelemetry.write((uint8_t*)&telem, sizeof(telem));
}`
  },

  sound_detector: {
    title: 'Real-Time Sound Detection & Automation',
    category: 'Embedded Systems & Automation',
    badge: 'Hardware Interrupts',
    img: 'assets/sound_detector.jpg',
    desc: 'An embedded acoustic signal processing system using the ESP32. Analyzes microphone amplitude pulses in real time, executing digital filtering algorithms to distinguish intentional claps from ambient noise, automatically actuating optically isolated AC relays.',
    specs: [
      { key: 'Processing Unit', val: 'ESP32 with Hardware Interrupts on GPIO pins' },
      { key: 'Acoustic Sensor', val: 'Electret microphone module with onboard LM393 comparator' },
      { key: 'Relay Actuation', val: 'Optocoupler-isolated 10A 250VAC mechanical relay module' },
      { key: 'Algorithm', val: 'Double-clap detection window with debounced acoustic interval timing' }
    ],
    code: `// Hardware Interrupt & Debounce Logic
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
    category: 'IoT Safety & Industrial Automation',
    badge: 'Hazard Detection',
    img: 'assets/gas_detector.jpg',
    desc: 'An automated hazard detection module designed for industrial and residential safety monitoring. Employs MQ electrochemical gas sensors to monitor concentrations of LPG, smoke, and alcohol, featuring a dual-stage buzzer alert and automated cloud notification mechanism.',
    specs: [
      { key: 'Sensor Probe', val: 'MQ-2 Gas / Smoke detector with tin dioxide sensitive layer' },
      { key: 'Alert Actuation', val: 'Active 85dB piezoelectric buzzer + dual status LEDs' },
      { key: 'Calibration', val: 'Logarithmic curve calculation converting raw 12-bit ADC to PPM' },
      { key: 'Cloud Interface', val: 'ESP32 Wi-Fi HTTP client sending instant alert webhooks' }
    ],
    code: `// Gas Concentration Calculation (PPM)
float calculateGasPPM(int adcValue) {
  float sensorVoltage = (adcValue / 4095.0) * 3.3;
  float sensorResistance = ((3.3 - sensorVoltage) / sensorVoltage) * RL_VALUE;
  float ratio = sensorResistance / Ro_CleanAir;

  // Logarithmic curve approximation for LPG/Smoke
  float ppm = pow(10, ((log10(ratio) - 0.45) / -0.38));
  return ppm;
}`
  }
};

function initProjectsFilterAndModal() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'translateY(0)'; }, 30);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(8px)';
          setTimeout(() => { card.style.display = 'none'; }, 200);
        }
      });
    });
  });

  const modalOverlay = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalTitle = document.getElementById('modal-title');
  const modalImg = document.getElementById('modal-img');
  const modalDesc = document.getElementById('modal-desc');
  const modalSpecsTable = document.getElementById('modal-specs-body');
  const modalCode = document.getElementById('modal-code-block');

  function openProjectModal(key) {
    const data = PROJECTS_DATA[key];
    if (!data || !modalOverlay) return;

    if (modalTitle) modalTitle.textContent = data.title;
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
  }

  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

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
   5. RESUME / CV VIEWER MODAL
   ========================================================================== */
function initResumeModal() {
  const resumeModal = document.getElementById('resume-modal');
  const openResumeBtns = document.querySelectorAll('[data-open-resume]');
  const closeResumeBtn = document.getElementById('resume-close-btn');
  const printResumeBtn = document.getElementById('print-resume-btn');

  function openResume() {
    if (!resumeModal) return;
    resumeModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeResume() {
    if (!resumeModal) return;
    resumeModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  openResumeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openResume();
    });
  });

  if (closeResumeBtn) closeResumeBtn.addEventListener('click', closeResume);
  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) closeResume();
    });
  }

  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      window.print();
    });
  }
}

/* ==========================================================================
   6. CONTACT & WEB3FORMS DISPATCH ENGINE
   ========================================================================== */
function initContactAndClipboard() {
  const toast = document.getElementById('toast-notice');
  const toastMsg = document.getElementById('toast-message');

  function showToast(message) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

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

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      const nameInput = document.getElementById('contact-name');
      const emailInput = document.getElementById('contact-email');
      const messageInput = document.getElementById('contact-message');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      if (!name || !email || !message) {
        e.preventDefault();
        showToast("Please fill in all required fields.");
        return;
      }

      // If running on local file system (file://), standard form POST bypasses CORS
      if (window.location.protocol === 'file:') {
        const sendBtn = contactForm.querySelector('button[type="submit"]');
        if (sendBtn) {
          sendBtn.innerHTML = `<span>Transmitting via Web3Forms... ⚡</span>`;
        }
        return true;
      }

      // If on live web server or GitHub Pages (http/https), use smooth AJAX
      e.preventDefault();
      const sendBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = sendBtn.innerHTML;

      sendBtn.innerHTML = `<span>Transmitting via Web3Forms... ⚡</span>`;
      sendBtn.disabled = true;

      try {
        const formData = new FormData(contactForm);

        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        });

        const data = await response.json();

        if (response.status === 200 && data.success) {
          showToast("Message Delivered! Your inquiry has been sent to Sagar's inbox.");
          contactForm.reset();
          sendBtn.innerHTML = `<span>Transmission Sent ✓</span>`;
        } else {
          throw new Error(data.message || "Web3Forms submission error");
        }
      } catch (err) {
        console.warn("AJAX submission error, submitting standard form:", err);
        contactForm.submit();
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
   7. SCROLL SPY & NAVBAR
   ========================================================================== */
function initScrollSpyAndNav() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;

    if (navbar) {
      if (scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    sections.forEach(sec => {
      const top = sec.offsetTop - 100;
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

  const mobileBtn = document.getElementById('mobile-nav-btn');
  const spatialDock = document.getElementById('spatial-dock');
  if (mobileBtn && spatialDock) {
    mobileBtn.addEventListener('click', () => {
      spatialDock.classList.toggle('mobile-open');
    });

    navLinks.forEach(l => {
      l.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          spatialDock.classList.remove('mobile-open');
        }
      });
    });
  }
}

/* ==========================================================================
   8. INTERACTIVE 3D SPATIAL SHOWCASE ENGINE
   ========================================================================== */
function initSpatialShowcase() {
  // 1. Scroll-linked progress ribbon
  const progressBar = document.getElementById('scroll-progress-bar');
  function updateScrollProgress() {
    if (!progressBar) return;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(Math.max((scrollTop / docHeight) * 100, 0), 100) : 0;
    progressBar.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 2. Smooth 3D perspective mouse tilt
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    document.querySelectorAll('[data-tilt-3d]').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-y * 10).toFixed(2);
        const rotateY = (x * 12).toFixed(2);
        card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      });
    });
  }

  // 3. Cursor spotlight sheen across spatial cards
  document.querySelectorAll('[data-spotlight-glow], .project-card, .achievement-card, .timeline-card, .about-card').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });

  // 4. Scroll-reveal choreography
  const revealEls = document.querySelectorAll('.reveal-on-scroll, .project-card, .achievement-card, .timeline-card, .about-card');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  // 5. Interactive Project Spotlight Stage
  const spotlightOrder = ['line_follower', 'rc_boat', 'weather', 'uav_drone', 'sound_detector', 'gas_detector'];
  let activeIdx = 0;

  const spImg = document.getElementById('spotlight-img');
  const spBadge = document.getElementById('spotlight-badge');
  const spCategory = document.getElementById('spotlight-category');
  const spTitle = document.getElementById('spotlight-title');
  const spDesc = document.getElementById('spotlight-desc');
  const spSpec = document.getElementById('spotlight-spec');
  const spModalBtn = document.getElementById('spotlight-modal-btn');
  const spPills = document.querySelectorAll('[data-spotlight]');
  const spPrev = document.getElementById('spotlight-prev');
  const spNext = document.getElementById('spotlight-next');

  function renderSpotlight(key) {
    const data = PROJECTS_DATA[key];
    if (!data) return;

    activeIdx = spotlightOrder.indexOf(key);
    if (activeIdx === -1) activeIdx = 0;

    if (spImg) spImg.src = data.img;
    if (spBadge) spBadge.textContent = data.badge;
    if (spCategory) spCategory.textContent = data.category;
    if (spTitle) spTitle.textContent = data.title;
    if (spDesc) spDesc.textContent = data.desc;
    if (spSpec && data.specs && data.specs.length > 0) {
      const leadSpec = data.specs[0];
      spSpec.innerHTML = `<span>${leadSpec.key}</span><strong>${leadSpec.val}</strong>`;
    }
    if (spModalBtn) {
      spModalBtn.setAttribute('data-open-modal', key);
    }

    spPills.forEach(p => {
      p.classList.toggle('active', p.getAttribute('data-spotlight') === key);
    });
  }

  spPills.forEach(pill => {
    pill.addEventListener('click', () => {
      renderSpotlight(pill.getAttribute('data-spotlight'));
    });
  });

  if (spPrev) {
    spPrev.addEventListener('click', () => {
      const prevIdx = (activeIdx - 1 + spotlightOrder.length) % spotlightOrder.length;
      renderSpotlight(spotlightOrder[prevIdx]);
    });
  }

  if (spNext) {
    spNext.addEventListener('click', () => {
      const nextIdx = (activeIdx + 1) % spotlightOrder.length;
      renderSpotlight(spotlightOrder[nextIdx]);
    });
  }

  renderSpotlight(spotlightOrder[0]);
}
