import {
  ASPECT_RATIO,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DEBUG_INFO_LINE_GAP,
  MARGIN,
  POINT_RADIUS,
} from "./constants.js";
import MovementPath from "./MovementPath.js";
import Point from "./Point.js";
import Vector from "./Vector.js";
const canvas = document.getElementById("canvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

let canvasElementWidth: number, canvasElementHeight: number;
function resetContext() {
  ctx.fillStyle = "hsl(100, 0%, 80%)";
  ctx.strokeStyle = "hsl(100, 0%, 80%)";
  ctx.lineWidth = 5;
  ctx.imageSmoothingEnabled = false;
  ctx.setLineDash([]);
}

function resizeCanvas() {
  const availableWidth = window.innerWidth - MARGIN * 2;
  const availableHeight = window.innerHeight - MARGIN * 2;

  if (availableWidth / availableHeight > ASPECT_RATIO) {
    canvasElementHeight = availableHeight;
    canvasElementWidth = canvasElementHeight * ASPECT_RATIO;
  } else {
    canvasElementWidth = availableWidth;
    canvasElementHeight = canvasElementWidth / ASPECT_RATIO;
  }

  canvas.style.width = `${canvasElementWidth}px`;
  canvas.style.height = `${canvasElementHeight}px`;
}

function init() {
  resizeCanvas();
  resetContext();
  window.addEventListener("resize", resizeCanvas);
}

function drawPoint(v: Point) {
  ctx.beginPath();
  ctx.arc(v.coordinates.x, v.coordinates.y, POINT_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.closePath();
}

function clearCanvas() {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

init();

let constraining = true;
let alwaysSnap = true;
let drawArms = true;
let drawContraints = false;
let showDebugInfo = true;

const points = [
  [640, 360],
  [800, 100],
  [300, 200],
  [500, 600],
  [700, 900],
].map((coordinate) => {
  const vector = new Vector(coordinate[0]!, coordinate[1]!);
  const point = new Point(vector, 70);

  return point;
});

for (let i = 0; i < points.length; i++) {
  const point = points[i];
  const nextPoint = points[i + 1];
  if (point && nextPoint) {
    point.addFollower(nextPoint);
  }
}

const mouse = Vector.zeroVector();
canvas.addEventListener("mousemove", (e) => {
  mouse.x = (e.offsetX * canvas.width) / canvasElementWidth;
  mouse.y = (e.offsetY * canvas.height) / canvasElementHeight;
});

const keyEvents = new Map<string, () => void>([
  [
    "t",
    () => {
      constraining = !constraining;
    },
  ],
  [
    "r",
    () => {
      alwaysSnap = !alwaysSnap;
    },
  ],
  [
    "d",
    () => {
      showDebugInfo = !showDebugInfo;
    },
  ],
  [
    "l",
    () => {
      drawArms = !drawArms;
    },
  ],
  [
    "c",
    () => {
      drawContraints = !drawContraints;
    },
  ],
]);

window.addEventListener("keydown", (e) => {
  const keyPressed = e.key.toLowerCase();
  if (keyEvents.keys().toArray().includes(keyPressed)) {
    const callback = keyEvents.get(keyPressed);
    callback && callback();
  }
});

const circularPath = MovementPath.circle(
  new Vector(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2),
  200,
  400,
);
const ellipticalPath = MovementPath.ellipse(
  new Vector(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2),
  300,
  200,
  400,
);
const linearPath = MovementPath.line(
  new Vector(1000, 200),
  new Vector(300, 700),
  200,
);

const easePath = MovementPath.ease(
  new Vector(1000, 200),
  new Vector(300, 700),
  200,
);

const mousePath = new MovementPath(() => mouse);

let lastTime = 0;
function animate(timestamp: number) {
  const dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  const FPS = Math.round(1 / dt);
  clearCanvas();
  resetContext();

  points[0]!.coordinates = mousePath.getPosition(dt);
  points[0]!.update(constraining, alwaysSnap);

  points.forEach((point) => {
    drawPoint(point);
    if (point.follower) {
      //   Show a line joining the anchor and the follower
      if (drawArms) {
        ctx.lineWidth = POINT_RADIUS;
        ctx.beginPath();
        ctx.moveTo(point.coordinates.x, point.coordinates.y);
        ctx.lineTo(point.follower.coordinates.x, point.follower.coordinates.y);
        ctx.stroke();
        ctx.closePath();
        resetContext();
      }

      //   Show Distance Constraint as broken-lined circle
      if (drawContraints) {
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.arc(
          point.coordinates.x,
          point.coordinates.y,
          point.distanceConstraint,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        ctx.closePath();
      }
    }
    resetContext();
  });

  if (showDebugInfo) {
    const debugInfo = [
      `FPS: ${FPS};`,
      `Anchor: {x: ${points[0]?.coordinates.x.toFixed(2)}, y: ${points[0]?.coordinates.y.toFixed(2)}};`,
      `Points: ${points.length};`,
      `Constraining: ${constraining};`,
      `AlwaysSnap: ${alwaysSnap};`,
    ];

    ctx.fillStyle = "hsl(180, 100%, 50%)";
    ctx.font = "bold 20px monospace";
    debugInfo.forEach((line, lineNo) => {
      ctx.fillText(line, 20, 40 + lineNo * DEBUG_INFO_LINE_GAP);
    });
  }

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
