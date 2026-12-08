import { promises as fs } from "fs";
import path from "path";

type EnterRecord = {
  userId: string;
  enterName: string;
  appliedEvents: string[];
};

export async function GET() {

  const filePath = path.join(
    process.cwd(),
    "data",
    "enter-history.json"
  );

  const file =
    await fs.readFile(
      filePath,
      "utf8"
    );

  const history =
    JSON.parse(
      file
    ) as EnterRecord[];

  const countMap:
    Record<string, number> = {};

  history.forEach(
    (enter) => {

      enter.appliedEvents.forEach(
        (title) => {

          const key =
            title.trim();

          countMap[key] =
            (countMap[key] || 0)
            + 1;

        }
      );

    }
  );

  return Response.json(
    countMap
  );

}
