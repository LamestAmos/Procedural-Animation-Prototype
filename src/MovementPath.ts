import Vector from "./Vector.js";

export default class MovementPath {
  #callback: (time: number) => Vector;
  #timePassed: number;
  constructor(callback: (time: number) => Vector) {
    this.#callback = callback;
    this.#timePassed = 0;
  }

  getPosition(dt: number, startTime = 0) {
    this.#timePassed += dt;
    return this.#callback(startTime + this.#timePassed - dt);
  }

  static circle(center: Vector, radius: number, speed: number) {
    return MovementPath.ellipse(center, radius, radius, speed);
  }

  static ellipse(
    center: Vector,
    majorRadius: number,
    minorRadius: number,
    speed: number,
  ) {
    return new MovementPath((t) => {
      const averageRadius = (minorRadius + majorRadius) / 2;
      const angularSpeed = speed / averageRadius;
      return new Vector(
        center.x + majorRadius * Math.cos(t * angularSpeed),
        center.y + minorRadius * Math.sin(t * angularSpeed),
      );
    });
  }

  static line(initialPosition: Vector, finalPosition: Vector, speed: number) {
    return new MovementPath((t) => {
      const differenceVector = Vector.sub(finalPosition, initialPosition);
      const unitDifferenceVector = differenceVector.unit();
      const distanceVector = unitDifferenceVector.scale(t * speed);
      const distanceTravelledSquared = distanceVector.lengthSquared;
      if (distanceTravelledSquared >= differenceVector.lengthSquared)
        return finalPosition;
      return Vector.add(initialPosition, distanceVector);
    });
  }

  static ease(
    initialPosition: Vector,
    finalPosition: Vector,
    initialSpeed: number,
  ) {
    return new MovementPath((t) => {
      const distance = Vector.sub(finalPosition, initialPosition).length;
      const deceleration = initialSpeed ** 2 / (2 * distance);
      const totalTime = initialSpeed / deceleration;
      if (t >= totalTime) return finalPosition;
      return MovementPath.line(
        initialPosition,
        finalPosition,
        initialSpeed - 0.5 * deceleration * t,
      ).getPosition(0, t);
    });
  }

  /**
   * @deprecated
   */
  static multiPath(
    points: readonly Vector[],
    turnRadius: number,
    speed: number,
  ) {
    return new MovementPath((t) => {
      return new Vector(t, t);
    });
  }
}
