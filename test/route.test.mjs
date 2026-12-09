import test from "node:test";
import assert from "node:assert/strict";
import { distanceKm, buildRoute, sampleRoute } from "../index.mjs";

test("one degree along the equator is about 111.2 km", () => {
  assert.ok(Math.abs(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 }) - 111.195) < .001);
});
test("marks long segments, accumulates distance, and samples the correct segment", () => {
  const route = buildRoute([{ lat: 0, lng: 0 }, { lat: 0, lng: 1 }, { lat: 0, lng: 5 }]);
  assert.deepEqual(route.legs.map(x => x.kind), ["short", "long"]);
  assert.equal(route.legs[1].startKm, route.legs[0].endKm);
  assert.equal(sampleRoute(route, route.legs[0].endKm).lng, 1);
  assert.ok(Math.abs(sampleRoute(route, route.totalKm * .6).lng - 3) < .00001);
});
test("takes the short direction across the date line", () => {
  const route = buildRoute([{ lat: 0, lng: 179 }, { lat: 0, lng: -179 }]);
  assert.ok(route.totalKm < 224);
  assert.equal(Math.abs(sampleRoute(route, route.totalKm / 2).lng), 180);
});
test("supports a singleton, repeated stops, and out-of-range sample distances", () => {
  const p = { lat: 1, lng: 2 }, q = { lat: 1, lng: 3 };
  for (const stops of [[p], [p,p]]) {
    const route = buildRoute(stops);
    assert.deepEqual(sampleRoute(route, 100), p);
  }
  const route = buildRoute([p, p, q]);
  assert.deepEqual(sampleRoute(route, -5), p);
  assert.deepEqual(sampleRoute(route, 1000), q);
});
test("discards extra input fields instead of copying them into the route", () => {
  const route = buildRoute([{ lat: 0, lng: 0, internalNote: "not included" }]);
  assert.deepEqual(route.start, { lat: 0, lng: 0 });
});
test("rejects invalid route parameters", () => {
  assert.throws(() => buildRoute([]), RangeError);
  assert.throws(() => buildRoute([{ lat: 91, lng: 0 }]), RangeError);
  assert.throws(() => buildRoute([{ lat: 0, lng: 0 }], { longLegKm: -1 }), RangeError);
  assert.throws(() => sampleRoute(buildRoute([{ lat: 0, lng: 0 }]), Infinity), RangeError);
});
