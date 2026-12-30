import { execFileSync } from "node:child_process"

const year = process.argv[2] ?? String(new Date().getFullYear())
if (!/^\d{4}$/.test(year)) throw Error("Usage: node scripts/activity.mjs [YYYY]")
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim()
if (git("rev-parse","--is-shallow-repository")==="true") {
  console.warn("Shallow checkout. Earlier commits may be missing.")
}
const months = Array.from({length:12},()=>({days:new Set(), commits:0}))
const email = git("config","user.email").toLowerCase()
for (const row of git("log","HEAD","--format=%as%x09%aE").split("\n")) {
  const [date, author] = row.split("\t")
  if (!date.startsWith(year+"-") || author?.toLowerCase()!==email) continue
  const month = months[Number(date.slice(5,7))-1]
  month.days.add(date)
  month.commits++
}
console.log("Local authored commits on this branch. GitHub counts other activity separately.")
console.table(months.map(({days,commits},i)=>({
  month:year+"-"+String(i+1).padStart(2,"0"), activeDays:days.size, commits
})))

