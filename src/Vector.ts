export default class Vector {
  x: number;
  y: number;
  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  add(that: Vector) {
    this.x += that.x;
    this.y += that.y;
    return this;
  }

  static add(v1: Vector, v2: Vector) {
    return new Vector(v1.x + v2.x, v1.y + v2.y);
  }

  sub(that: Vector) {
    this.x -= that.x;
    this.y -= that.y;
    return this;
  }

  static sub(v1: Vector, v2: Vector) {
    return new Vector(v1.x - v2.x, v1.y - v2.y);
  }

  get length() {
    return Math.sqrt(this.lengthSquared);
  }

  get lengthSquared() {
    return this.x * this.x + this.y * this.y;
  }

  unit() {
    if (this.lengthSquared === 0) {
      return Vector.zeroVector();
    }
    return new Vector(this.x, this.y).scale(1 / this.length);
  }

  scale(scalar: number) {
    return this.scaleX(scalar).scaleY(scalar);
  }

  scaleX(scalar: number) {
    this.x *= scalar;
    return this;
  }

  scaleY(scalar: number) {
    this.y *= scalar;
    return this;
  }

  static scaleX(v: Vector, scalar: number) {
    return new Vector(v.x, v.y).scaleX(scalar);
  }
  static scaleY(v: Vector, scalar: number) {
    return new Vector(v.x, v.y).scaleY(scalar);
  }

  static scale(v: Vector, scalar: number) {
    return new Vector(v.x, v.y).scale(scalar);
  }

  clone() {
    return new Vector(this.x, this.y);
  }

  static zeroVector() {
    return new Vector(0, 0);
  }
}
