"use client";

import { useState, type FormEvent } from "react";
import type { MyGameInfo, MyOverview, SortOrder } from "@/lib/game/types";
import { deriveHistoryInsights } from "@/lib/game/insights";
import { Lobby } from "./Lobby";
import { percent } from "./melody-view";
import { ProgressChart } from "./ProgressChart";
import { useUrlState } from "./useUrlState";

interface HomeProps {
  overview: MyOverview;
  onEnterRoom: (roomId: string) => void;
  onOpenClassroom: (classroomId: string) => void;
  onOpenSpectate: (roomId: string) => void;
  onRefresh: () => void;
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

const GAME_SORT_KEYS = [
  "fecha",
  "codigo",
  "rondas",
  "posicion",
  "alturas",
  "ritmo",
  "general",
] as const;

type GameSortKey = (typeof GAME_SORT_KEYS)[number];

const sortValue = (game: MyGameInfo, key: GameSortKey): number | string => {
  switch (key) {
    case "fecha":
      return Date.parse(game.finishedAt);
    case "codigo":
      return game.code;
    case "rondas":
      return game.roundCount;
    case "posicion":
      return game.position;
    case "alturas":
      return game.pitch;
    case "ritmo":
      return game.rhythm;
    case "general":
      return game.overall;
  }
};

export const Home = ({
  overview,
  onEnterRoom,
  onOpenClassroom,
  onOpenSpectate,
  onRefresh,
}: HomeProps) => {
  const [classroomName, setClassroomName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [params, setParams] = useUrlState();

  const canTeach = overview.role === "professor" || overview.role === "admin";
  const canPlay = overview.role !== "professor";
  const historyInsights = deriveHistoryInsights(
    overview.games.slice().reverse(),
  );
  const tab = params.get("tab") ?? "inicio";
  const sortParam = params.get("sort") ?? "fecha";
  const sortKey: GameSortKey = GAME_SORT_KEYS.includes(sortParam as GameSortKey)
    ? (sortParam as GameSortKey)
    : "fecha";
  const dir: SortOrder = params.get("dir") === "asc" ? "asc" : "desc";
  const sortedGames = overview.games.slice().sort((a, b) => {
    const left = sortValue(a, sortKey);
    const right = sortValue(b, sortKey);
    const comparison =
      typeof left === "string"
        ? left.localeCompare(right as string)
        : left - (right as number);
    return dir === "desc" ? -comparison : comparison;
  });

  const respond = async (id: string, action: "accept" | "reject") => {
    setError(null);
    const response = await fetch(`/api/invitations/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ action }),
    });
    const body = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    if (!response.ok) {
      setError(body.error ?? "No se pudo responder la invitación");
      return;
    }
    onRefresh();
  };

  const createClassroom = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/classrooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: classroomName }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(body.error ?? "No se pudo crear el salón");
      }
      setClassroomName("");
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear el salón");
    } finally {
      setBusy(false);
    }
  };

  const tabButton = (id: string, label: string) => (
    <button
      className={`rounded px-3 py-1 text-sm ${tab === id ? "bg-indigo-600 font-medium text-white" : "border border-zinc-300 hover:bg-zinc-50"}`}
      onClick={() => setParams({ tab: id })}
    >
      {label}
    </button>
  );

  const toggleSort = (key: GameSortKey) => {
    const nextOrder: SortOrder =
      key === sortKey ? (dir === "desc" ? "asc" : "desc") : "desc";
    setParams({ sort: key, dir: nextOrder });
  };

  const sortHeader = (key: GameSortKey, label: string) => (
    <th className="p-2">
      <button
        className="flex items-center gap-1 font-semibold hover:text-indigo-600"
        onClick={() => toggleSort(key)}
      >
        {label}
        <span className="text-zinc-400 text-xs">
          {key === sortKey ? (dir === "desc" ? "▼" : "▲") : "↕"}
        </span>
      </button>
    </th>
  );

  return (
    <div className="space-y-8">
      {canTeach && overview.liveGames.length > 0 ? (
        <div className="space-y-3">
          <h2 className="font-semibold text-xl">Partidas en desarrollo</h2>
          {overview.liveGames.map((game) => (
            <div
              key={game.roomId}
              className="flex flex-wrap justify-between items-center gap-3 bg-emerald-50 p-4 border border-emerald-200 rounded-lg"
            >
              <div>
                <p className="font-medium">
                  <code className="bg-white px-1 rounded">{game.code}</code> ·
                  Ronda {game.currentRound} de {game.roundCount}
                </p>
                <p className="text-zinc-600 text-sm">
                  {game.classroomNames.join(", ")} · {game.players.join(", ")}
                </p>
              </div>
              <button
                className="bg-emerald-600 hover:bg-emerald-700 px-3 py-1 rounded font-medium text-white text-sm"
                onClick={() => onOpenSpectate(game.roomId)}
              >
                Espectar
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {overview.invitations.length > 0 ? (
        <div className="space-y-3">
          <h2 className="font-semibold text-xl">Invitaciones pendientes</h2>
          {overview.invitations.map((invitation) => (
            <div
              key={invitation.id}
              className="flex flex-wrap justify-between items-center gap-3 bg-white p-4 border border-zinc-200 rounded-lg"
            >
              <div>
                <p className="font-medium">{invitation.classroomName}</p>
                <p className="text-zinc-500 text-sm">
                  Docente: {invitation.teacherName} ·{" "}
                  {formatDate(invitation.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  className="bg-emerald-600 hover:bg-emerald-700 px-3 py-1 rounded font-medium text-white text-sm"
                  onClick={() => void respond(invitation.id, "accept")}
                >
                  Aceptar
                </button>
                <button
                  className="hover:bg-zinc-50 px-3 py-1 border border-zinc-300 rounded text-sm"
                  onClick={() => void respond(invitation.id, "reject")}
                >
                  Rechazar
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {canTeach ? (
        <div className="space-y-4">
          <h2 className="font-semibold text-xl">Mis salones de clase</h2>
          {overview.classrooms.length === 0 ? (
            <p className="text-zinc-500 text-sm">
              Aún no has creado ningún salón.
            </p>
          ) : (
            <div className="space-y-2">
              {overview.classrooms.map((classroom) => (
                <button
                  key={classroom.id}
                  className="flex justify-between items-center bg-white p-4 border border-zinc-200 hover:border-indigo-300 rounded-lg w-full text-left"
                  onClick={() => onOpenClassroom(classroom.id)}
                >
                  <span className="font-medium">{classroom.name}</span>
                  <span className="text-zinc-500 text-sm">
                    {classroom.memberCount} estudiantes ·{" "}
                    {classroom.pendingCount} invitaciones pendientes
                  </span>
                </button>
              ))}
            </div>
          )}
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(event) => void createClassroom(event)}
          >
            <label className="block">
              <span className="font-medium text-zinc-700 text-sm">
                Nuevo salón
              </span>
              <input
                className="block mt-1 p-2 border border-zinc-300 rounded w-64"
                value={classroomName}
                onChange={(event) => setClassroomName(event.target.value)}
                placeholder="Nombre del salón"
                required
                minLength={2}
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-4 py-2 rounded font-medium text-white"
            >
              Crear salón
            </button>
          </form>
        </div>
      ) : null}

      {canPlay ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {tabButton("inicio", "Inicio")}
            {tabButton("progreso", "Progreso")}
            {tabButton("partidas", "Partidas")}
          </div>
          {tab === "inicio" ? <Lobby onEnter={onEnterRoom} /> : null}
          {tab === "progreso" ? (
            overview.games.length === 0 ? (
              <p className="text-zinc-500 text-sm">
                Aún no has jugado ninguna partida.
              </p>
            ) : (
              <div className="space-y-4">
                <ProgressChart
                  games={overview.games.slice().reverse()}
                  onSelect={onEnterRoom}
                />
                {historyInsights.length > 0 ? (
                  <div className="bg-white p-3 border border-zinc-200 rounded-lg">
                    <ul className="space-y-1 pl-5 text-zinc-600 text-sm list-disc">
                      {historyInsights.map((insight) => (
                        <li key={insight}>{insight}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            )
          ) : null}
          {tab === "partidas" ? (
            overview.games.length === 0 ? (
              <p className="text-zinc-500 text-sm">
                Aún no has jugado ninguna partida.
              </p>
            ) : (
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-zinc-300 border-b">
                    {sortHeader("fecha", "Fecha")}
                    {sortHeader("codigo", "Código")}
                    {sortHeader("rondas", "Rondas")}
                    {sortHeader("posicion", "Posición")}
                    {sortHeader("alturas", "Alturas")}
                    {sortHeader("ritmo", "Ritmo")}
                    {sortHeader("general", "General")}
                  </tr>
                </thead>
                <tbody>
                  {sortedGames.map((game) => (
                    <tr
                      key={game.roomId}
                      className="hover:bg-zinc-50 border-zinc-200 border-b cursor-pointer"
                      onClick={() => onEnterRoom(game.roomId)}
                    >
                      <td className="p-2">{formatDate(game.finishedAt)}</td>
                      <td className="p-2">
                        <code className="bg-zinc-100 px-1 rounded">
                          {game.code}
                        </code>
                      </td>
                      <td className="p-2">{game.roundCount}</td>
                      <td className="p-2">
                        {game.position} de {game.playerCount}
                      </td>
                      <td className="p-2">{percent(game.pitch)}</td>
                      <td className="p-2">{percent(game.rhythm)}</td>
                      <td className="p-2">{percent(game.overall)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : null}
        </div>
      ) : null}

      {error ? <p className="text-red-600 text-sm">{error}</p> : null}
    </div>
  );
};
