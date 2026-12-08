const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

const rows = [];

fs.createReadStream(
  path.join(
    __dirname,
    "..",
    "data",
    "entrant-history.csv"
  )
)
.pipe(
  csv({
    headers: false
  })
)
.on("data", (row) => {

  rows.push(
    Object.values(row)
  );

})
.on("end", () => {

  const result = [];

  rows.slice(7).forEach((cols)=>{

    const userId =
      String(cols[1] || "")
        .trim();

    const enterName =
      String(cols[2] || "")
        .trim();

    if (!enterName) return;

    const appliedEvents =
      cols
        .slice(4)
        .map(v =>
          String(v || "").trim()
        )
        .filter(Boolean);

    result.push({
      userId,
      enterName,
      appliedEvents
    });

  });

  fs.writeFileSync(
    path.join(
      __dirname,
      "..",
      "app",
      "enter-history.json"
    ),
    JSON.stringify(
      result,
      null,
      2
    ),
    "utf8"
  );

  console.log(
    `${result.length}人生成`
  );

});
