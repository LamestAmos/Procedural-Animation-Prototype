import Vector from "./Vector.js";

export default class Point {
  anchor: Point | null;
  follower: Point | null;
  coordinates: Vector;
  distanceConstraint: number;
  constructor(
    coordinates: Vector,
    distanceConstraint = 100,
    anchor: Point | null = null,
    follower: Point | null = null,
  ) {
    this.coordinates = coordinates;
    this.anchor = anchor;
    this.follower = follower;
    this.distanceConstraint = distanceConstraint;

    if (follower) {
      this.addFollower(follower);
    }
  }

  addFollower(follower: Point) {
    this.follower = follower;
    follower.anchor = this;
  }

  update(constraining: boolean, alwaysSnap: boolean) {
    if (this.anchor) {
      const diffVec = Vector.sub(this.coordinates, this.anchor.coordinates);

      if (
        alwaysSnap ||
        (constraining &&
          diffVec.lengthSquared > this.anchor.distanceConstraint ** 2)
      ) {
        const scaledDiffVec = Vector.scale(
          diffVec.unit(),
          this.anchor.distanceConstraint,
        );
        const dv = Vector.add(this.anchor.coordinates, scaledDiffVec);
        this.coordinates = dv;
      }
    }

    if (this.follower) {
      this.follower.update(constraining, alwaysSnap);
    }
  }

  static lonePoint(x: number, y: number) {
    return new Point(new Vector(x, y));
  }
}
