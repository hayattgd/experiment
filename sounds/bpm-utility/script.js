const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

let isRunning = false;
let nextNoteTime = 0;
let nextMeasureTime = 0;
let interval = null;
let startTime = 0;

const Play = document.getElementById("play");
const Stop = document.getElementById("stop");
const Bpm = document.getElementById("bpm");

let measure_denominator;
let measure_numerator;
let beat;
let ctx;
let circle_size = 5;

const Controls = document.getElementById("controls");

function CreateMetronome() {
  const root = document.createElement("div");
  root.classList.add("panel");

  beat = document.createElement("canvas");
  beat.width = 1024;
  beat.height = 100;
  beat.classList.add("panel");

  ctx = beat.getContext("2d");

  const measurement = document.createElement("p");
  measurement.classList.add("multiple-control");

  const measure_name = document.createElement("p");
  measure_name.textContent = "Measure: ";

  measure_numerator = document.createElement("input");
  measure_numerator.classList.add("input-but-output");
  measure_numerator.style = "width: 25px; text-align: right;";
  measure_numerator.type = "number";
  measure_numerator.value = 4;

  measure_denominator = document.createElement("input");
  measure_denominator.classList.add("input-but-output");
  measure_denominator.style = "width: 25px; text-align: left;";
  measure_denominator.type = "number";
  measure_denominator.value = 4;

  measurement.appendChild(measure_name);
  measurement.appendChild(measure_numerator);

  measure_divider = document.createElement("p");
  measure_divider.textContent = "/";

  measurement.appendChild(measure_divider);
  measurement.appendChild(measure_denominator);

  root.appendChild(beat);
  root.appendChild(measurement);

  measure_denominator.addEventListener("change", play);
  measure_numerator.addEventListener("change", play);

  return root;
}

function PlayClick(time) {
  const osc = audioCtx.createOscillator();

  osc.type = "sine";
  osc.frequency.value = 1024;
  osc.connect(audioCtx.destination);

  osc.start(time);
  osc.stop(time + 0.05);
}

Play.onclick = play;

Stop.onclick = stop;

function stop() {
  if (!isRunning) return;

  clearInterval(interval);
  isRunning = false;
}

function play() {
  if (isRunning) stop();

  startTime = audioCtx.currentTime;
  nextNoteTime = audioCtx.currentTime;
  nextMeasureTime = audioCtx.currentTime;
  interval = setInterval(() => {
    while (nextNoteTime < audioCtx.currentTime + 0.25) {
      PlayClick(nextNoteTime);

      const secondsPerBeat = 60.0 / Bpm.value * 4 / measure_denominator.value;
      nextNoteTime += secondsPerBeat;
      setTimeout(() => { circle_size = 10; }, 180);
    }
  }, 25);
  isRunning = true;
}

Bpm.addEventListener("change", play);

Controls.appendChild(CreateMetronome());

function lerp(v0, v1, t) {
  return (1 - t) * v0 + t * v1;
}

function draw() {
  circle_size = lerp(circle_size, 5, 0.1);
  const interval = 300 / measure_denominator.value;
  const length = interval * measure_numerator.value;
  const start_offset = 512 - length * 0.5;
  ctx.clearRect(0, 0, 10000, 100);
  ctx.strokeStyle = "white";
  ctx.lineWidth = "3px";
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.moveTo(start_offset, 50);
  ctx.lineTo(start_offset + length, 50);
  ctx.closePath();
  ctx.stroke();

  for (let i = 0; i <= measure_numerator.value; i++) {
    ctx.beginPath();
    ctx.moveTo(start_offset + i * interval, 0);
    ctx.lineTo(start_offset + i * interval, 100);
    ctx.closePath();
    ctx.stroke();
  }

  if (isRunning) {
    ctx.beginPath();
    ctx.arc(start_offset + (audioCtx.currentTime - startTime) * 300 / 4 * Bpm.value / 60 % (measure_numerator.value / measure_denominator.value * 300), 50, circle_size, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(draw);
}

requestAnimationFrame(draw);
