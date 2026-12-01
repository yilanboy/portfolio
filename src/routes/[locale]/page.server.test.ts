import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { load } from "./+page.server.js";
import { Locale, Theme } from "#lib/enums.js";

function makeCookies(initial: Record<string, string> = {}) {
  const store: Record<string, string> = { ...initial };

  return {
    store,
    jar: {
      get: vi.fn((key: string) => store[key]),
      set: vi.fn((key: string, value: string) => {
        store[key] = value;
      }),
    },
  };
}

type LoadArgs = Parameters<typeof load>[0];

async function callLoad(args: LoadArgs) {
  try {
    const result = await load(args);
    return { result, redirect: null as null | { status: number; location: string } };
  } catch (e) {
    // SvelteKit redirect throws an object with status + location
    if (e && typeof e === "object" && "status" in e && "location" in e) {
      return {
        result: null,
        redirect: {
          status: (e as { status: number }).status,
          location: (e as { location: string }).location,
        },
      };
    }
    throw e;
  }
}

describe("[locale]/+page.server load", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns locale + theme when params.locale is valid", async () => {
    const cookies = makeCookies();

    const { result, redirect } = await callLoad({
      params: { locale: Locale.En },
      cookies: cookies.jar,
    } as unknown as LoadArgs);

    expect(redirect).toBeNull();
    expect(result).toEqual({
      locale: Locale.En,
      theme: Theme.Light,
    });
  });

  it("persists params.locale in the cookie when params.locale is valid", async () => {
    const cookies = makeCookies();

    await callLoad({
      params: { locale: Locale.Ja },
      cookies: cookies.jar,
    } as unknown as LoadArgs);

    expect(cookies.jar.set).toHaveBeenCalledWith("locale", Locale.Ja, { path: "/" });
  });

  it("redirects to the cookie locale (301) when params.locale is invalid but the cookie holds a valid locale", async () => {
    const cookies = makeCookies({ locale: Locale.Cn });

    const { redirect } = await callLoad({
      params: { locale: "fr" },
      cookies: cookies.jar,
    } as unknown as LoadArgs);

    expect(redirect).not.toBeNull();
    expect(redirect?.status).toBe(301);
    expect(redirect?.location).toBe(`/${Locale.Cn}`);
  });

  it("redirects to /zh-tw (301) when neither params.locale nor the cookie are valid", async () => {
    const cookies = makeCookies();

    const { redirect } = await callLoad({
      params: { locale: "invalid" },
      cookies: cookies.jar,
    } as unknown as LoadArgs);

    expect(redirect).not.toBeNull();
    expect(redirect?.status).toBe(301);
    expect(redirect?.location).toBe(`/${Locale.Tw}`);
    expect(cookies.jar.set).toHaveBeenCalledWith("locale", Locale.Tw, { path: "/" });
  });

  it("returns the theme stored in the cookie when it is a known theme value", async () => {
    const cookies = makeCookies({ theme: Theme.Dark });

    const { result } = await callLoad({
      params: { locale: Locale.En },
      cookies: cookies.jar,
    } as unknown as LoadArgs);

    expect(result?.theme).toBe(Theme.Dark);
  });

  it("falls back to Light theme and writes a non-httpOnly theme cookie when none is set", async () => {
    const cookies = makeCookies();

    const { result } = await callLoad({
      params: { locale: Locale.En },
      cookies: cookies.jar,
    } as unknown as LoadArgs);

    expect(result?.theme).toBe(Theme.Light);
    expect(cookies.jar.set).toHaveBeenCalledWith("theme", Theme.Light, {
      path: "/",
      httpOnly: false,
    });
  });

  it("writes the locale cookie before redirecting when the cookie locale is the only valid source", async () => {
    const cookies = makeCookies({ locale: Locale.Ja });

    await callLoad({
      params: { locale: "fr" },
      cookies: cookies.jar,
    } as unknown as LoadArgs);

    // the implementation rewrites the cookie before throwing the redirect
    expect(cookies.jar.set).toHaveBeenCalledWith("locale", Locale.Ja, { path: "/" });
  });
});
