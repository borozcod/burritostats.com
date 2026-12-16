// Run: node test.js
const assert = require("node:assert")
const { parseSegment, stravaId, convert, calc } = require("./app.js")

const loop = parseSegment("?d=1.25&u=mi&t=loop&n=Park%20Loop")
assert.deepStrictEqual(loop, { d: 1.25, u: "mi", t: "loop", n: "Park Loop", s: "" })
assert.strictEqual(parseSegment(""), null)
assert.strictEqual(parseSegment("?d=abc"), null)
assert.strictEqual(parseSegment("?d=-1"), null)
assert.strictEqual(parseSegment("?d=0"), null)
assert.strictEqual(parseSegment("?d=2&u=bad&t=bad").u, "mi")

assert.deepStrictEqual(calc(loop, "10", "30", "mi"), { toGo: 20, distance: 25 })
assert.strictEqual(calc(loop, "40", "30", "mi").toGo, 0)
assert.strictEqual(calc(loop, "", "", "mi").distance, 0)

const ob = parseSegment("?d=2&u=km&t=ob")
assert.strictEqual(calc(ob, "0", "5", "km").distance, 20) // 5 efforts x 2 km x 2 ways

assert.ok(Math.abs(convert(1, "mi", "km") - 1.609344) < 1e-9)
assert.ok(Math.abs(convert(convert(3, "km", "mi"), "mi", "km") - 3) < 1e-9)
assert.ok(Math.abs(calc(ob, "0", "5", "mi").distance - 20 / 1.609344) < 1e-9)

assert.strictEqual(stravaId("https://www.strava.com/segments/12345678?filter=overall"), "12345678")
assert.strictEqual(stravaId("strava.com/segments/123"), "123")
assert.strictEqual(stravaId(" 12345678 "), "12345678")
assert.strictEqual(stravaId("https://evil.com/x"), "")
assert.strictEqual(stravaId("javascript:alert(1)"), "")
assert.strictEqual(parseSegment("?d=1&s=abc").s, "")
assert.strictEqual(parseSegment("?d=1&s=999").s, "999")

console.log("ok")
