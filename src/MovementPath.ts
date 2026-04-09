import Vector from "./Vector.js";

export default class MovementPath {
  #callback: (time: number) => Vector;
  constructor(callback: (time: number) => Vector) {
    this.#callback = callback;
  }

  getPosition(time: number) {
    return this.#callback(time);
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
      const timePassed = t / 1000;
      const averageRadius = (minorRadius + majorRadius) / 2;
      const angularSpeed = speed / averageRadius;
      return new Vector(
        center.x + majorRadius * Math.cos(timePassed * angularSpeed),
        center.y + minorRadius * Math.sin(timePassed * angularSpeed),
      );
    });
  }

  static line(initialPosition: Vector, finalPosition: Vector, speed: number) {
    return new MovementPath((t) => {
      const timePassed = t / 1000;
      const differenceVector = Vector.sub(finalPosition, initialPosition);
      const unitDifferenceVector = differenceVector.unit();
      const distanceVector = unitDifferenceVector.scale(timePassed * speed);
      const distanceTravelledSquared = distanceVector.lengthSquared;
      if (distanceTravelledSquared >= differenceVector.lengthSquared)
        return finalPosition;
      return Vector.add(initialPosition, distanceVector);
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
