# Itinerary Route Timeline

Turn itinerary coordinates into distance-based keyframes for a map animation. The engine has no dependencies, credentials or runtime network calls. It does not include map tiles, personal itineraries, a map renderer, road routing or video export.

```js
import { buildRoute, sampleRoute } from "./index.mjs";

// Synthetic example.
const route = buildRoute([
  { lat: 0, lng: 0 },
  { lat: 0, lng: 1 },
  { lat: 0, lng: 5 },
]);
const midpoint = sampleRoute(route, route.totalKm / 2);
console.log(midpoint); // { lat: 0, lng: 2.5 }
```

- `distanceKm(a, b)`: straight-line distance on a sphere, in kilometers.
- `buildRoute(stops, { longLegKm = 260 })`: segment distances and short/long labels for transition choices. These labels are hints, not real transport information.
- `sampleRoute(route, distanceAlongKm)`: coordinates along a segment, with distances clamped to the route. Interpolation is linear in latitude and longitude, not a great-circle path.

Run the tests with `npm test` (Node 20+).

## 한국어

여행 동선을 애니메이션으로 만들 때 전체 거리, 구간별 길이, 이동 중 좌표를 계산하는 작은 모듈입니다. 실제 길찾기나 지도 이미지는 포함하지 않습니다. 예시 좌표는 가상입니다.

Source preview. No redistribution license has been selected.
