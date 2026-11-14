import { describe, expect, it } from "vitest";
import { routeFor } from "./router";

describe("guardas de ruta", () => {
  it("manda a login cuando no hay sesión", () => {
    expect(routeFor("/", false)).toEqual({ page: "login", redirect: "/login" });
    expect(routeFor("/app", false)).toEqual({ page: "login", redirect: "/login" });
    expect(routeFor("/login", false)).toEqual({ page: "login" });
    expect(routeFor("/signup", false)).toEqual({ page: "signup" });
    expect(routeFor("/desconocida", false)).toEqual({ page: "login", redirect: "/login" });
  });

  it("con sesión no deja ver las pantallas de acceso", () => {
    expect(routeFor("/", true)).toEqual({ page: "app", redirect: "/app" });
    expect(routeFor("/login", true)).toEqual({ page: "app", redirect: "/app" });
    expect(routeFor("/signup", true)).toEqual({ page: "app", redirect: "/app" });
    expect(routeFor("/app", true)).toEqual({ page: "app" });
  });

  it("las páginas legales son públicas", () => {
    expect(routeFor("/impressum", false)).toEqual({ page: "impressum" });
    expect(routeFor("/datenschutz", true)).toEqual({ page: "datenschutz" });
    expect(routeFor("/Impressum/", false)).toEqual({ page: "impressum" });
  });

  it("deja pasar el callback de OAuth siempre", () => {
    expect(routeFor("/auth/callback", false)).toEqual({ page: "callback" });
    expect(routeFor("/auth/callback", true)).toEqual({ page: "callback" });
  });

  it("normaliza barras finales, mayúsculas y query", () => {
    expect(routeFor("/Login/", false)).toEqual({ page: "login" });
    expect(routeFor("/app?x=1", true)).toEqual({ page: "app" });
    expect(routeFor("/auth/callback#code=1", false)).toEqual({ page: "callback" });
  });
});
