let vec = CreateDraggablePoint();
let angle = CreateAdjustableAngle();

ratio = 0.01;

vec.x = 150;
vec.y = 150;
angle.angle = Math.PI / 4;
angle.radius = 25;

function Update() {
  UpdateDraggablePoint(vec);
  UpdateAdjustableAngle(angle);
  if (isNaN(angle.angle)) {
    angle.angle = 0;
  }
  let scalar = GetLength(0, 0, vec.x, vec.y);
  if (angle.dragging) {
    vec.x = Math.cos(angle.angle);
    vec.y = Math.sin(angle.angle);
    vec.x *= scalar;
    vec.y *= scalar;
  }
  let vecn = Normalize(vec.x, vec.y);
  if (vecn.x > 0) {
    angle.angle = Math.acos(vecn.y);
  } else {
    angle.angle = -Math.acos(vecn.y);
  }
  DrawXYAxis();
  Circle(0, 0, "#ffffff87", 100);
  Arrow(0, 0, vecn.x / ratio, vecn.y / ratio);
  Line(0, 0, vec.x, vec.y, "#ffffff7b", 2);
  Line(0, 0, vec.x, 0, "#ffffff7b", 2);
  Line(vec.x, 0, vec.x, vec.y, "#ffffff7b", 2);
  let tri_angle = 0;
  tri_angle = Math.abs(angle.angle % (Math.PI / 2));
  if (vecn.y > 0) {
    tri_angle = Math.PI / 2 - tri_angle;
  }
  DrawText(
    `${(scalar * ratio).toFixed(1)}(${vecn.x.toFixed(1)}, ${vecn.y.toFixed(1)})<br>= (${(vec.x * ratio).toFixed(1)}, ${(vec.y * ratio).toFixed(1)})`,
    vec.x + 20,
    vec.y + 60,
  );
  if (vec.x > 0) {
    DrawText(
      `${(scalar * ratio).toFixed(1)} sin${(tri_angle * (180 / Math.PI)).toFixed(0)}°`,
      vec.x + 10,
      vec.y / 2,
      true,
      18,
    );
  } else {
    DrawText(
      `${(scalar * ratio).toFixed(1)} sin${(tri_angle * (180 / Math.PI)).toFixed(0)}°`,
      vec.x - 80,
      vec.y / 2,
      true,
      18,
    );
  }
  DrawText(
    `${(scalar * ratio).toFixed(1)} cos${(tri_angle * (180 / Math.PI)).toFixed(0)}°`,
    vec.x / 2 - 20,
    0,
    true,
    18,
  );
  DrawAdjustableAngle(angle);
  DrawDraggablePoint(vec, undefined, false);
}
