"use client";

import { useState } from "react";

export default function LoginPage() {

  const [password, setPassword] =
    useState("");

  const login = () => {

    document.cookie =
      `mentor-auth=${password}; path=/`;

    window.location.href =
      "/mentor";

  };

  return (
    <main
      style={{
        maxWidth: 400,
        margin: "100px auto",
      }}
    >
      <h1>
        メンター専用サイト
      </h1>

      <input
        type="password"
        value={password}
        onChange={(e)=>
          setPassword(
            e.target.value
          )
        }
      />

      <button
        onClick={login}
      >
        ログイン
      </button>
    </main>
  );

}
