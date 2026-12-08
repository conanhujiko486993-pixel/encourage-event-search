"use client";

import {
  useEffect,
  useMemo,
  useState
} from "react";

import events from "../events.json";

type EnterRecord = {
  userId: string;
  enterName: string;
  appliedEvents: string[];
};

type EventItem = {
  id: string;
  title: string;
  status: string;
  genre: string;
  needs: string;
  startLabel: string;
  endLabel: string;
  url: string;
};

type RecommendedEvent = EventItem & {
  recommendationScore: number;
  matchedCategories: string[];
  applicationCount: number;
};

const supportCategories = [
  "自己分析",
  "ガクチカ",
  "ES",
  "GD",
  "面接",
  "業界研究",
  "企業研究",
  "インターン",
  "早期選考",
];

// 全角スペース・半角スペース・改行などの空白を除去して正規化
const normalized = (text: string) => text.replace(/\s/g, "").trim();

export default function MentorPage() {
  const [keyword, setKeyword] =
  useState("");

  const [
  applicationCountMap,
  setApplicationCountMap
] =
useState<
  Record<string, number>
>({});

const [eventKeyword, setEventKeyword] =
  useState("");

const [selectedCategories,
setSelectedCategories] =
  useState<string[]>([]);

  const [enterResults,
setEnterResults] =
  useState<EnterRecord[]>([]);

const [selectedEnter,
setSelectedEnter] =
  useState<EnterRecord | null>(
    null
  );

const toggleCategory = (
  category: string
) => {

  setSelectedCategories(
    (prev) => {

      if (
        prev.includes(category)
      ) {
        return prev.filter(
          (v) => v !== category
        );
      }

      return [
        ...prev,
        category,
      ];
    }
  );

};

useEffect(() => {

  fetch(
    "/api/event-count"
  )
    .then((res) =>
      res.json()
    )
    .then((data) =>
      setApplicationCountMap(
        data
      )
    );

}, []);

const searchEnter = async (
  value: string
) => {

  setKeyword(value);

  if (!value.trim()) {

    setEnterResults([]);

    return;

  }

  const response =
    await fetch(
      `/api/enter-search?keyword=${encodeURIComponent(
        value
      )}`
    );

  const data =
    await response.json();

  setEnterResults(data);

};

  const recommendedEvents =
  useMemo<
    RecommendedEvent[]
  >(() => {

    if (!selectedEnter) {
      return [];
    }

    const uniqueEvents =
      Array.from(
        new Map(
          (
            events as EventItem[]
          ).map((event) => [
            `${event.id}-${event.title}`,
            event,
          ])
        ).values()
      );

    return uniqueEvents
      .filter((event) => {

        const alreadyApplied =
          selectedEnter.appliedEvents.some(
            (applied) =>
              normalized(applied) ===
              normalized(event.title)
          );

          if (
  eventKeyword &&
  !event.title.includes(
    eventKeyword
  )
) {
  return false;
}

        return !alreadyApplied;

      })
      .map((event) => {

        let score = 0;

        const matchedCategories =
          selectedCategories.filter(
            (category) =>

              event.title.includes(
                category
              )

              ||

              event.genre.includes(
                category
              )

              ||

              event.needs.includes(
                category
              )

          );

        score +=
          matchedCategories.length * 10;

        const applicationCount =
  applicationCountMap[
    event.title.trim()
  ] || 0;

        score += Math.min(
          applicationCount,
          100
        );

        return {
          ...event,
          recommendationScore:
            score,
          matchedCategories,
          applicationCount,
        };

      })
      .filter((event) => {

        if (
          selectedCategories.length ===
          0
        ) {
          return true;
        }

        return (
          event.matchedCategories
            .length > 0
        );

      })
      .sort((a, b) => {

        return (
          b.recommendationScore -
          a.recommendationScore
        );

      });

  }, [
  selectedEnter,
  selectedCategories,
  eventKeyword,
  applicationCountMap,
]);

  return (
    <main
      style={{
        maxWidth: 1400,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1>メンター専用 未申込イベント推薦システム</h1>

      <div
        style={{
          marginTop: 24,
          marginBottom: 24,
        }}
      >
        <input
          value={keyword}
          onChange={(e) =>
  searchEnter(
    e.target.value
  )
}          placeholder="エンター名を検索"
          style={{
            width: "100%",
            padding: 12,
          }}
        />
      </div>

      {enterResults.length > 0 && (
        <section>
          <h2>エンター候補</h2>

          {enterResults.map((enter) => (
            <div
              key={enter.userId}
              style={{
                border: "1px solid #ddd",
                padding: 16,
                borderRadius: 12,
                marginBottom: 12,
              }}
            >
              <strong>{enter.enterName}</strong>

              <p>USERID:{enter.userId}</p>

              <p>申込済み:{enter.appliedEvents.length}件</p>

              <button onClick={() => setSelectedEnter(enter)}>選択</button>
            </div>
          ))}
        </section>
      )}

      {selectedEnter && (
        <>
          <section
            style={{
              marginTop: 32,
              padding: 20,
              border: "2px solid #2563eb",
              borderRadius: 16,
            }}
          >
            <h2>選択中：{selectedEnter.enterName}</h2>

<div
  style={{
    marginTop: 20
  }}
>
  <p>
    現在困っていること
  </p>

  <div
    style={{
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
      marginTop: 12,
    }}
  >
    {supportCategories.map(
      (category) => {

        const active =
          selectedCategories.includes(
            category
          );

        return (
          <button
            key={category}
            type="button"
            onClick={() =>
              toggleCategory(
                category
              )
            }
            style={{
              padding:
                "8px 14px",
              borderRadius:
                "999px",
              border: active
                ? "2px solid #2563eb"
                : "1px solid #ccc",
              background: active
                ? "#2563eb"
                : "#fff",
              color: active
                ? "#fff"
                : "#333",
            }}
          >
            {category}
          </button>
        );

      }
    )}
  </div>
</div>

            <p>USERID：{selectedEnter.userId}</p>

            <p>申込済イベント数：{selectedEnter.appliedEvents.length}件</p>
          </section>

          <section
            style={{
              marginTop: 32,
            }}
          >
            <h2>未申込イベント</h2>

            <input
              value={eventKeyword}
              onChange={(e) => setEventKeyword(e.target.value)}
              placeholder="イベント名で検索"
              style={{
                width: "100%",
                padding: 12,
                marginTop: 12,
                marginBottom: 20,
              }}
            />

            <p>推薦可能：{recommendedEvents.length}件</p>

            {recommendedEvents.slice(0, 100).map((event, index) => (
              <div
                key={`${event.id}-${event.title}-${index}`}
                style={{
                  border: "1px solid #ddd",
                  padding: 16,
                  borderRadius: 12,
                  marginBottom: 12,
                }}
              >
                <p>{event.status}</p>

                <h3>{event.title}</h3>

<div
  style={{
    marginBottom: 8,
  }}
>
  {event.matchedCategories.map(
    (category) => (
      <span
        key={category}
        style={{
          padding:
            "4px 8px",
          borderRadius:
            "999px",
          background:
            "#dbeafe",
          marginRight: 4,
        }}
      >
        {category}
      </span>
    )
  )}
</div>

<div
  style={{
    display: "flex",
    gap: 8,
    marginBottom: 8,
  }}
>
  <strong>
    ⭐
    {
      event.recommendationScore
    }
    点
  </strong>

  <span>
    👥
    {
      event.applicationCount
    }
    人
  </span>
</div>

<p>
  申込者数：
  {
    applicationCountMap[
  event.title.trim()
] || 0
  }
  人
</p>

                <p>{event.startLabel}</p>

                <a href={event.url} target="_blank" rel="noreferrer">
                  詳細を見る
                </a>
              </div>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
