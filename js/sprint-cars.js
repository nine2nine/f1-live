import { slug } from "./util.js";

export const sprintCars = [
  "Ferrari", "McLaren", "Mercedes", "Red Bull Racing", "Aston Martin", "Alpine",
  "Audi", "Cadillac", "Haas F1 Team", "Racing Bulls", "Williams"
].map(name => ({ id: slug(name), name }));

export function sprintCar(id) {
  return sprintCars.find(car => car.id === id) || sprintCars[0];
}
