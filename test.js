// Run: node test.js
const assert = require("node:assert")
const { parseSegment, convert, calc } = require("./app.js")

const loop = parseSegment("?d=1.25&u=mi&t=loop&n=Park%20Loop")
assert.deepStrictEqual(loop, { d: 1.25, u: "mi", t: "loop", n: "Park Loop" })
assert.strictEqual(parseSegment(""), null)
assert.strictEqual(parseSegment("?d=abc"), null)
assert.strictEqual(parseSegment("?d=-1"), null)
assert.strictEqual(parseSegment("?d=0"), null)
assert.strictEqual(parseSegment("?d=2&u=bad&t=bad").u, "mi")

assert.deepStrictEqual(calc(loop, "10", "30", "mi"), { toGo: 20, distance: 25 })
assert.strictEqual(calc(loop, "40", "30", "mi").toGo, 0)
assert.strictEqual(calc(loop, "", "", "mi").distance, 0)

const ob = parseSegment("?d=2&u=km&t=ow")
assert.strictEqual(calc(ob, "0", "5", "km").distance, 20) // 5 efforts x 2 km x 2 ways
assert.strictEqual(parseSegment("?d=2&t=ob").t, "ow") // old links keep doubling

assert.ok(Math.abs(convert(1, "mi", "km") - 1.609344) < 1e-9)
assert.ok(Math.abs(convert(convert(3, "km", "mi"), "mi", "km") - 3) < 1e-9)
assert.ok(Math.abs(calc(ob, "0", "5", "mi").distance - 20 / 1.609344) < 1e-9)

console.log("ok")
