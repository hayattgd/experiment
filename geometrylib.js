const canvas = document.getElementsByTagName("canvas")[0];
const container = document.getElementsByClassName("canvas-container")[0];

const geometryError = document.getElementById("geometry-error");

const ctx = canvas.getContext("2d");

const defaultColor = "white";
const defaultWidth = 3;

let ratio = 0.1;

let _text_current_id = 0;

let pointer = {
  x: 0,
  y: 0,
  lastX: 0,
  lastY: 0,
  relativeX: 0,
  relativeY: 0,
  down: false,
  downnow: false,
  clickProcessed: false,
  moveProcessed: false,
  cursor: "default",
};

function SetCursor(cursor) {
  if (pointer.cursor == "default") {
    pointer.cursor = cursor;
  }
}

function XYZtoCanvas(x, y, z) {
  return GeometryToCanvas(XYZtoXY(x, y, z));
}

function XYZtoXY(x, y, z) {
  return { x: x + z, y: x * -0.5 + z * 0.5 + y };
}

function XYtoXYZWithYLock(x, y) {
  return { x: x / 2 - y, y: 0, z: x / 2 + y };
}

function GetCenter() {
  return { x: canvas.width / 2, y: canvas.height / 2 };
}

function FullLength() {
  return Math.max(canvas.width * 4, canvas.height * 4);
}

function DrawXYAxis() {
  Line(-canvas.width, 0, canvas.width, 0, "#eb5c5c70", 2);
  Line(0, -canvas.height, 0, canvas.height, "#86e08370", 2);
}

function DrawXYZAxis() {
  var xaxis = XYZtoXY(canvas.width * 2, 0, 0);
  var yaxis = XYZtoXY(0, canvas.height, 0, 0);
  var zaxis = XYZtoXY(0, 0, canvas.width * 2);

  Line(-xaxis.x, -xaxis.y, xaxis.x, xaxis.y, "#eb5c5c70", 2);
  Line(-yaxis.x, -yaxis.y, yaxis.x, yaxis.y, "#86e08370", 2);
  Line(-zaxis.x, -zaxis.y, zaxis.x, zaxis.y, "#83aae070", 2);
}

function CanvasToGeometry(x, y) {
  const center = GetCenter();
  return { x: x - center.x, y: -y + center.y };
}

function GeometryToCanvas(x, y) {
  const center = GetCenter();
  return { x: x + center.x, y: -y + center.y };
}

function Resize() {
  canvas.width = container.clientWidth;
  canvas.height = container.clientHeight;
  Tick();
}

function Line(
  x1,
  y1,
  x2,
  y2,
  color = defaultColor,
  width = defaultWidth,
  string,
) {
  const a = GeometryToCanvas(x1, y1);
  const b = GeometryToCanvas(x2, y2);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  if (string) {
    DrawText(string, (x1 + x2) / 2 + 20, (y1 + y2) / 2 - 10);
  }
}

function Point(x, y, color = defaultColor, radius = 5) {
  const p = GeometryToCanvas(x, y);
  ctx.beginPath();
  ctx.arc(p.x, p.y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
}

function Circle(x, y, color = defaultColor, radius = 5, fillColor) {
  const p = GeometryToCanvas(x, y);
  ctx.beginPath();
  ctx.arc(p.x, p.y, radius, 0, 2 * Math.PI);
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.stroke();
}

function Angle(
  x,
  y,
  angle = -Math.PI / 2,
  value = Math.PI,
  color = defaultColor,
  radius = 5,
  fillColor,
  drawInfo = true,
) {
  const p = GeometryToCanvas(x, y);
  ctx.beginPath();
  ctx.arc(p.x, p.y, radius, angle, value + angle);
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.stroke();
  if (drawInfo) {
    DrawText(`${((180 / Math.PI) * value).toFixed(0)}°`, x, y + 70, true);
  }
}

function DrawText(
  string,
  x = 0,
  y = 0,
  overlap = false,
  size = 27,
  font = "serif",
  color = defaultColor,
) {
  const id = `canvas-text-${_text_current_id}`;
  const pos = GeometryToCanvas(x, y);
  let element = document.getElementById(id);
  if (!element) {
    element = document.createElement("span");
    element.id = id;
    element.style.position = "absolute";
    element.style.font = `${size}px ${font}`;
    element.style.color = color;
    element.style.cursor = "text";
    if (overlap) {
      element.style.cursor = "default";
    }
    container.appendChild(element);
  }
  if (!(element.textContent === string)) {
    element.innerHTML = string;
  }
  element.style.left = `${pos.x}px`;
  element.style.top = `${pos.y}px`;
  _text_current_id += 1;
}

function ArrowHead(
  x,
  y,
  angle,
  length,
  color = defaultColor,
  width = defaultWidth,
) {
  Line(
    x,
    y,
    x - length * Math.cos(angle - Math.PI / 5.5),
    y - length * Math.sin(angle - Math.PI / 5.5),
    color,
    width,
  );
  Line(
    x,
    y,
    x - length * Math.cos(angle + Math.PI / 5.5),
    y - length * Math.sin(angle + Math.PI / 5.5),
    color,
    width,
  );
}

function Arrow(x1, y1, x2, y2, color = defaultColor, width = defaultWidth) {
  const headLength = Math.min(40, Math.hypot(x2 - x1, y2 - y1));
  Line(x1, y1, x2, y2, color, width);

  const angle = GetAngle(x1, y1, x2, y2);
  ArrowHead(x2, y2, angle, headLength, color, width);
}

function Direction(
  angle,
  x,
  y,
  color = defaultColor,
  length = 100,
  width = defaultWidth,
) {
  if (x == undefined || y == undefined) {
    x = GetCenter().x;
    y = GetCenter().y;
  }
  Arrow(
    x,
    y,
    x + length * Math.cos(angle),
    y + length * Math.sin(angle),
    color,
    width,
  );
}

function Plane(
  normal,
  x,
  y,
  color = defaultColor,
  length = 300,
  width = defaultWidth,
) {
  if (x == undefined || y == undefined) {
    x = 0;
    y = 0;
  }
  const xoffset = (length / 2) * Math.cos(normal + Math.PI / 2);
  const yoffset = (length / 2) * Math.sin(normal + Math.PI / 2);
  Line(x - xoffset, y - yoffset, x + xoffset, y + yoffset, color, width);
}

function CreateDraggablePoint() {
  return { x: 0, y: 0, radius: 6, dragging: false };
}

function DrawDraggablePoint(point, color = defaultColor, drawInfo = true) {
  Point(point.x, point.y, color, point.radius);
  if (drawInfo) {
    DrawText(
      `(${(point.x * ratio).toFixed(1)}, ${(point.y * ratio).toFixed(1)})`,
      point.x + 20,
      point.y - 10,
      true,
    );
  }
}

function DrawDraggablePoint3D(point, color = defaultColor, drawInfo = true) {
  Point(point.x, point.y, color, point.radius);
  var transformed = XYtoXYZWithYLock(point.x, point.y);
  if (drawInfo) {
    DrawText(
      `(${(transformed.x * ratio).toFixed(1)}, ${(transformed.y * ratio).toFixed(1)}, ${(transformed.z * ratio).toFixed(1)})`,
      point.x + 20,
      point.y - 10,
    );
  }
}

function UpdateDraggablePoint(point) {
  if (!pointer.down) {
    point.dragging = false;
  }

  if (point.dragging) {
    SetCursor("grabbing");
    point.x += pointer.relativeX;
    point.y -= pointer.relativeY;
    pointer.moveProcessed = true;
  }

  const p = GeometryToCanvas(point.x, point.y);

  if (GetLength(p.x, p.y, pointer.x, pointer.y) <= point.radius + 1) {
    SetCursor("grab");
    if (!pointer.clickProcessed && pointer.downnow) {
      point.dragging = true;
      pointer.clickProcessed = true;
    }
  }
}

function CreateAdjustableAngle() {
  return {
    x: 0,
    y: 0,
    radius: 5,
    startangle: Math.PI / -2,
    angle: Math.PI,
    dragging: false,
  };
}

function DrawAdjustableAngle(
  angle,
  color = defaultColor,
  fillColor,
  drawInfo = true,
) {
  Angle(
    angle.x,
    angle.y,
    angle.startangle,
    angle.angle,
    color,
    angle.radius,
    fillColor,
    drawInfo,
  );
}

function UpdateAdjustableAngle(angle) {
  if (!pointer.down) {
    angle.dragging = false;
  }

  const p = GeometryToCanvas(angle.x, angle.y);

  if (GetLength(p.x, p.y, pointer.x, pointer.y) <= angle.radius + 1) {
    SetCursor("grab");
    if (!pointer.clickProcessed && pointer.downnow) {
      angle.dragging = true;
      pointer.clickProcessed = true;
    }
  }

  if (angle.dragging) {
    SetCursor("grabbing");
    let geometryp = CanvasToGeometry(pointer.x, pointer.y);
    let pointern = Normalize(geometryp.x - angle.x, geometryp.y - angle.y);
    if (pointern.x > 0) {
      angle.angle = -Math.acos(pointern.y) - angle.startangle;
    } else {
      angle.angle = Math.acos(pointern.y) - angle.startangle;
    }
    pointer.moveProcessed = true;
  }
}

function CreateDraggableCircle() {
  return {
    x: 0,
    y: 0,
    pointRadius: 6,
    radius: 50,
    pdragging: false,
    rdragging: false,
  };
}

function DrawDraggableCircle(
  circle,
  color = defaultColor,
  fillColor,
  drawInfo = true,
) {
  Point(circle.x, circle.y, color, circle.pointRadius);
  Point(circle.x + circle.radius, circle.y, color, circle.pointRadius);
  Circle(circle.x, circle.y, color, circle.radius, fillColor);
  if (drawInfo) {
    DrawText(
      `(${(circle.x * ratio).toFixed(1)}, ${(circle.y * ratio).toFixed(1)})<br>r=${(circle.radius * ratio).toFixed(1)}`,
      circle.x + circle.radius + 5,
      circle.y - 10,
    );
  }
}

function UpdateDraggableCircle(circle) {
  if (!pointer.down) {
    circle.pdragging = false;
    circle.rdragging = false;
  }

  if (circle.pdragging) {
    SetCursor("grabbing");
    circle.x += pointer.relativeX;
    circle.y -= pointer.relativeY;
    pointer.moveProcessed = true;
  }

  if (circle.rdragging) {
    SetCursor("grabbing");
    circle.radius = Math.max(circle.radius + pointer.relativeX, 10);
    pointer.moveProcessed = true;
  }

  const p = GeometryToCanvas(circle.x, circle.y);

  if (GetLength(p.x, p.y, pointer.x, pointer.y) <= circle.pointRadius + 1) {
    SetCursor("grab");
    if (!pointer.clickProcessed && pointer.downnow) {
      circle.pdragging = true;
      pointer.clickProcessed = true;
    }
  }

  if (
    GetLength(p.x + circle.radius, p.y, pointer.x, pointer.y) <=
    circle.pointRadius + 1
  ) {
    SetCursor("grab");
    if (!pointer.clickProcessed && pointer.downnow) {
      circle.rdragging = true;
      pointer.clickProcessed = true;
    }
  }
}

function Tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pointer.moveProcessed = false;
  if (geometryError) {
    try {
      console.log("ticked");
      Update();
      geometryError.style.display = "none";
    } catch (er) {
      console.log("errored");
      geometryError.textContent = `Error: ${er}`;
      geometryError.style.display = "block";
    }
  } else {
    Update();
  }

  const containerrect = container.getBoundingClientRect();
  for (var i = 0; i < container.children.length; i++) {
    const child = container.children[i];
    if (child.tagName != "SPAN" || child.style.cursor != "text") {
      continue;
    }
    const thisrect = child.getBoundingClientRect();
    for (var j = 0; j < container.children.length; j++) {
      if (i == j) {
        continue;
      }
      const other = container.children[j];
      if (other.tagName != "SPAN") {
        continue;
      }
      const otherrect = other.getBoundingClientRect();
      if (
        thisrect.x <= otherrect.x + otherrect.width &&
        thisrect.x + thisrect.width >= otherrect.x &&
        thisrect.y <= otherrect.y + otherrect.height &&
        thisrect.y + thisrect.height >= otherrect.y
      ) {
        if (thisrect.y < otherrect.y) {
          child.style.top = `${otherrect.y - thisrect.height - containerrect.y}px`;
          console.log("aabb intersect upp");
        } else {
          child.style.top = `${otherrect.y + otherrect.height - containerrect.y}px`;
          console.log("aabb intersect downn");
        }
      }
    }
  }

  pointer.downnow = false;
  pointer.relativeX = 0;
  pointer.relativeY = 0;
  pointer.clickProcessed = false;
  canvas.style.cursor = pointer.cursor;
  pointer.cursor = "default";
  _text_current_id = 0;
}

function GetAngle(x1, y1, x2, y2) {
  return Math.atan2(y2 - y1, x2 - x1);
}

function GetLength(x1, y1, x2, y2) {
  return Math.hypot(x1 - x2, y1 - y2);
}

function CalcDot(x1, y1, x2, y2) {
  return x1 * x2 + y1 * y2;
}

function Normalize(x, y) {
  const length = GetLength(0, 0, x, y);
  return { x: x / length, y: y / length };
}

window.onresize = Resize;

window.addEventListener("pointerdown", (ev) => {
  pointer.down = true;
  pointer.downnow = true;
  Tick();
});

window.addEventListener("pointerup", (ev) => {
  pointer.down = false;
  Tick();
});

window.addEventListener("pointermove", (ev) => {
  if (ev.target.tagName != "SPAN" && ev.target.tagName != "CANVAS") {
    return;
  }
  let elementOffsetX = 0;
  let elementOffsetY = 0;
  if (ev.target.tagName == "SPAN") {
    let bound = ev.target.getBoundingClientRect();
    let canvasbound = canvas.getBoundingClientRect();
    elementOffsetX = bound.x - canvasbound.x;
    elementOffsetY = bound.y - canvasbound.y;
  }
  pointer.x = ev.offsetX + elementOffsetX;
  pointer.y = ev.offsetY + elementOffsetY;
  pointer.relativeX = pointer.x - pointer.lastX;
  pointer.relativeY = pointer.y - pointer.lastY;
  pointer.lastX = ev.offsetX + elementOffsetX;
  pointer.lastY = ev.offsetY + elementOffsetY;
  Tick();
});

window.onpageshow = Resize;
