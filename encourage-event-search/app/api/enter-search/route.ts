import { NextRequest } from "next/server";
import { promises as fs } from "fs";
import path from "path";

type EnterRecord = {
  userId: string;
  enterName: string;
  appliedEvents: string[];
};

export async function GET(
  request: NextRequest
) {
  const keyword =
    request.nextUrl.searchParams.get(
      "keyword"
    ) || "";

  if (!keyword) {
    return Response.json([]);
  }

  const password =
  request.cookies.get(
    "mentor-auth"
  )?.value;

if (
  password !==
  process.env.MENTOR_PASSWORD
) {
  return Response.json(
    { error: "Unauthorized" },
    { status: 401 }
  );
}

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

  const results =
    history
      .filter((enter) =>
        enter.enterName.includes(
          keyword
        )
      )
      .slice(0, 30);

  return Response.json(
    results
  );
}
