// Local Legend calculator. No build step: loaded directly by index.html.
// Pure functions first (tested in test.js), DOM wiring below.

var KM_PER_MI = 1.609344

// Reads a segment from a query string. Returns null when it isn't a valid segment.
function parseSegment(search) {
  var p = new URLSearchParams(search)
  var d = Number(p.get("d"))
  if (!p.has("d") || !(d > 0) || !isFinite(d)) return null
  return {
    d: d,
    u: p.get("u") === "km" ? "km" : "mi",
    t: p.get("t") === "ob" ? "ob" : "loop",
    n: (p.get("n") || "").trim(),
    s: stravaId(p.get("s")),
  }
}

// Pulls the segment ID out of a Strava segment link or a bare ID. "" when there is none.
// Only the ID goes in the URL, so the page can only ever link to strava.com.
function stravaId(text) {
  var m = String(text || "").trim().match(/^(\d+)$|strava\.com\/segments\/(\d+)/)
  return m ? m[1] || m[2] : ""
}

function convert(value, from, to) {
  if (from === to) return value
  return from === "mi" ? value * KM_PER_MI : value / KM_PER_MI
}

// Efforts still needed, and the distance that takes in the display unit.
function calc(seg, mine, target, showUnit) {
  var toGo = Math.max(0, (parseInt(target, 10) || 0) - (parseInt(mine, 10) || 0))
  var perEffort = convert(seg.d, seg.u, showUnit) * (seg.t === "ob" ? 2 : 1)
  return { toGo: toGo, distance: toGo * perEffort }
}

function describe(seg) {
  return seg.d + " " + seg.u + " · " + (seg.t === "ob" ? "Out & Back" : "Loop")
}

if (typeof module !== "undefined") module.exports = { parseSegment: parseSegment, stravaId: stravaId, convert: convert, calc: calc }

if (typeof document !== "undefined") {
  var $ = function (id) { return document.getElementById(id) }
  var seg = parseSegment(location.search)

  if (!seg) {
    var form = $("setup")
    form.hidden = false
    if (location.search) $("setup-error").hidden = false
    $("strava").addEventListener("input", function () { $("strava").setCustomValidity("") })
    form.addEventListener("submit", function (e) {
      e.preventDefault()
      var data = new FormData(form)
      var q = new URLSearchParams({ d: String(Number(data.get("d"))), u: data.get("u"), t: data.get("t") })
      var n = String(data.get("n") || "").trim()
      if (n) q.set("n", n)
      var link = String(data.get("s") || "").trim()
      if (link) {
        var id = stravaId(link)
        if (!id) {
          $("strava").setCustomValidity("Paste a link like strava.com/segments/12345, or just the segment number.")
          $("strava").reportValidity()
          return
        }
        q.set("s", id)
      }
      location.search = q.toString()
    })
  } else {
    $("segment").hidden = false
    var title = seg.n || "Segment"
    document.title = title + " · Local Legend Calculator"
    if (seg.s) {
      var a = document.createElement("a")
      a.href = "https://www.strava.com/segments/" + seg.s
      a.target = "_blank"
      a.rel = "noopener"
      a.textContent = title + " ↗"
      $("seg-name").appendChild(a)
    } else {
      $("seg-name").textContent = title
    }
    $("seg-info").textContent = describe(seg)

    // Saved per segment URL, on this device only.
    var key = "ll:" + location.search
    var saved = JSON.parse(localStorage.getItem(key) || "{}")
    $("mine").value = saved.mine || ""
    $("target").value = saved.target || ""

    var show = seg.u // always starts in the unit picked at setup

    var update = function () {
      var r = calc(seg, $("mine").value, $("target").value, show)
      $("to-go").textContent = r.toGo
      $("dist").textContent = r.distance.toFixed(2) + " " + show
      $("unit-swap").textContent = "Show in " + (show === "mi" ? "km" : "mi")
      localStorage.setItem(key, JSON.stringify({ mine: $("mine").value, target: $("target").value }))
    }
    $("mine").addEventListener("input", update)
    $("target").addEventListener("input", update)
    $("unit-swap").addEventListener("click", function () {
      show = show === "mi" ? "km" : "mi"
      update()
    })
    update()

    $("copy").addEventListener("click", function () {
      navigator.clipboard.writeText(location.href).then(function () {
        $("copy").textContent = "Copied!"
        setTimeout(function () { $("copy").textContent = "Copy link" }, 1500)
      })
    })

    $("print").addEventListener("click", function () {
      var qr = qrcode(0, "M")
      qr.addData(location.href) // href is percent-encoded ASCII, which the library's default byte mode handles
      qr.make()
      $("qr").innerHTML = qr.createSvgTag({ cellSize: 8, margin: 0, scalable: true })
      $("print-name").textContent = title
      $("print-info").textContent = describe(seg)
      window.print()
    })
  }
}
