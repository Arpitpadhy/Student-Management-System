let originalData = []
let filteredData = []
let currentMode = "default"

async function loadData() {
  const res = await fetch("students.json")
  const data = await res.json()
  originalData = data.map((s, i) => ({ ...s, _index: i }))
  filteredData = [...originalData]
  renderDefaultTable(filteredData)
}
loadData()

const searchInput = document.getElementById("searchInput")
const searchBtn = document.getElementById("searchBtn")
const studentsBody = document.getElementById("studentsBody")
const tableDefault = document.getElementById("tableDefault")
const tableGender = document.getElementById("tableGender")
const femaleBody = document.getElementById("femaleBody")
const maleBody = document.getElementById("maleBody")
const buttons = document.querySelectorAll(".button-row button")

function toFullName(s) {
  return `${s.first_name} ${s.last_name}`.trim()
}

function renderRowHTML(s) {
  const avatarSrc = s.img || s.image || ""
  const fullName = toFullName(s)
  const passingText = s.passing ? "passing" : "failed"
  const passingClass = s.passing ? "passing" : "failed"
  return `
    <tr>
      <td>
        <div class="name-cell">
          ${avatarSrc ? `<img src="${avatarSrc}" alt="${fullName}" class="avatar" />` : `<div class="avatar" style="background:#e5e7eb"></div>`}
          <div>${fullName}</div>
        </div>
      </td>
      <td>${s.gender ?? "-"}</td>
      <td>${s.class ?? "-"}</td>
      <td>${s.marks ?? "-"}</td>
      <td><span class="pill ${passingClass}">${passingText}</span></td>
      <td>${s.email ?? "-"}</td>
    </tr>
  `
}

function renderDefaultTable(list) {
  currentMode = "default"
  tableGender.classList.add("hidden")
  tableDefault.classList.remove("hidden")
  studentsBody.innerHTML = list.map(renderRowHTML).join("")
}

function renderGenderTables(list) {
  currentMode = "gender"
  tableDefault.classList.add("hidden")
  tableGender.classList.remove("hidden")
  const females = list.filter(s => (s.gender || "").toLowerCase() === "female")
  const males = list.filter(s => (s.gender || "").toLowerCase() === "male")
  femaleBody.innerHTML = females.map(renderRowHTML).join("")
  maleBody.innerHTML = males.map(renderRowHTML).join("")
}

function applySearch() {
  const q = searchInput.value.trim().toLowerCase()
  filteredData = !q ? [...originalData] : originalData.filter(s =>
    (s.first_name || "").toLowerCase().includes(q) ||
    (s.last_name || "").toLowerCase().includes(q) ||
    (s.email || "").toLowerCase().includes(q)
  )
  currentMode === "gender" ? renderGenderTables(filteredData) : renderDefaultTable(filteredData)
}

searchInput.addEventListener("input", applySearch)
searchBtn.addEventListener("click", applySearch)

function sortAZ() {
  renderDefaultTable([...filteredData].sort((a, b) => toFullName(a).localeCompare(toFullName(b))))
}
function sortZA() {
  renderDefaultTable([...filteredData].sort((a, b) => toFullName(b).localeCompare(toFullName(a))))
}
function sortByMarksAsc() {
  renderDefaultTable([...filteredData].sort((a, b) => (a.marks ?? Infinity) - (b.marks ?? Infinity)))
}
function filterPassingOnly() {
  renderDefaultTable(filteredData.filter(s => !!s.passing))
}
function sortByClassAsc() {
  renderDefaultTable([...filteredData].sort((a, b) => (a.class ?? Infinity) - (b.class ?? Infinity)))
}
function sortByGenderSplit() {
  renderGenderTables(filteredData)
}

buttons.forEach(btn => {
  btn.addEventListener("click", () => {
    const type = btn.getAttribute("data-sort")
    if (type === "az") sortAZ()
    if (type === "za") sortZA()
    if (type === "marks") sortByMarksAsc()
    if (type === "passing") filterPassingOnly()
    if (type === "class") sortByClassAsc()
    if (type === "gender") sortByGenderSplit()
  })
})
