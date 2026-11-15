const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

console.log("最新版のCSVを読み込み中...");

const dataDir = path.join(__dirname, "..", "data");
const outputPath = path.join(__dirname, "..", "app", "events.json");

const csvFiles = fs
  .readdirSync(dataDir)
  .filter((file) => file.toLowerCase().endsWith(".csv"));

if (csvFiles.length === 0) {
  console.error("CSVファイルが見つかりません");
  process.exit(1);
}

// dataフォルダ内で最も新しく更新されたCSVを使用
const csvFile = csvFiles
  .map((file) => ({
    file,
    modifiedTime: fs.statSync(path.join(dataDir, file)).mtimeMs
  }))
  .sort((a, b) => b.modifiedTime - a.modifiedTime)[0].file;

const csvPath = path.join(dataDir, csvFile);
const events = [];

function normalizeStartDate(value) {
  if (!value) {
    return "";
  }

  const text = String(value).trim();

  // 例：2026/11/25 (水) 18:00
  const match = text.match(
    /(\d{4})\/(\d{1,2})\/(\d{1,2}).*?(\d{1,2}):(\d{2})/
  );

  if (!match) {
    return "";
  }

  const [, year, month, day, hour, minute] = match;

  return (
    `${year}-` +
    `${month.padStart(2, "0")}-` +
    `${day.padStart(2, "0")}T` +
    `${hour.padStart(2, "0")}:` +
    `${minute}`
  );
}

fs.createReadStream(csvPath)
  .pipe(
    csv({
      headers: [
        "status",
        "id",
        "genre",
        "needs",
        "title",
        "url",
        "startLabel",
        "endLabel"
      ],

      // 1行目と2行目を読み飛ばし、3行目からデータとして読む
      skipLines: 2
    })
  )
  .on("data", (row) => {
    const event = {
      status: String(row.status || "").trim(),
      id: String(row.id || "").trim(),
      genre: String(row.genre || "").trim(),
      needs: String(row.needs || "").trim(),
      title: String(row.title || "").trim(),
      url: String(row.url || "").trim(),

      // 検索・並び替え用
      start: normalizeStartDate(row.startLabel),

      // 画面表示用
      startLabel: String(row.startLabel || "").trim(),
      endLabel: String(row.endLabel || "").trim()
    };

    // イベント名もURLもない完全な空行は除外
    if (!event.title && !event.url) {
      return;
    }

    events.push(event);
  })
  .on("end", () => {
    fs.writeFileSync(
      outputPath,
      JSON.stringify(events, null, 2),
      "utf8"
    );

    const datedEvents = events.filter((event) => event.start).length;

    console.log(`使用したCSV：${csvFile}`);
    console.log(`✅ ${events.length}件のイベントを更新しました`);
    console.log(`✅ 日付検索対応：${datedEvents}件`);
  })
  .on("error", (error) => {
    console.error("CSVの読み込み中にエラーが発生しました");
    console.error(error);
    process.exit(1);
  });
  