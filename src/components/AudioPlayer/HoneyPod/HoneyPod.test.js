import { act, fireEvent, render, screen } from "@testing-library/react";
import axios from "axios";
import { setSession } from "../../../api";
import { PasswordProvider } from "../../Password/PasswordContext";
import { AudioPlayerProvider } from "../AudioPlayerContext";
import albums from "./bandcamp.json";
import HoneyPod from "./HoneyPod";

// The first two songs of the first album are in the private storage
jest.mock("./library.json", () => {
  const [first] = jest.requireActual("./bandcamp.json");
  return first.tracks.slice(0, 2).map(({ id }) => id);
});

const [first, second, third] = albums[0].tracks;
const click = (name) => act(async () => fireEvent.click(screen.getByRole("button", { name })));

const openFirstAlbum = async () => {
  const { container } = render(
    <PasswordProvider>
      <AudioPlayerProvider>
        <HoneyPod isOpen onClose={() => {}} />
      </AudioPlayerProvider>
    </PasswordProvider>
  );
  await click(/^Albums/);
  await act(async () => fireEvent.click(container.querySelector(".honeypod__screen li button")));
  await click(first.title);
  return { audio: container.querySelector("audio"), frame: () => container.querySelector("iframe") };
};

beforeEach(() => {
  jest.spyOn(window.HTMLMediaElement.prototype, "play").mockResolvedValue();
  jest.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  jest
    .spyOn(axios, "get")
    .mockImplementation(async (url) => ({ data: { url: `https://r2.test/${url.split("/").pop()}` } }));
  Element.prototype.scrollTo = () => {};
  setSession(null);
});

test("without the password songs play on Bandcamp", async () => {
  const { frame } = await openFirstAlbum();
  expect(frame().src).toContain(`track=${first.id}`);
  expect(axios.get).not.toHaveBeenCalled();
});

test("with the password private songs play in the jar, one after another", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  const { audio, frame } = await openFirstAlbum();
  expect(frame()).toBeNull();
  expect(audio.src).toBe(`https://r2.test/${first.id}`);

  await act(async () => fireEvent.ended(audio));
  expect(audio.src).toBe(`https://r2.test/${second.id}`);

  // The third one was not uploaded
  await click("Next song");
  expect(frame().src).toContain(`track=${third.id}`);
});

test("a private song that fails falls back to Bandcamp", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  const { audio, frame } = await openFirstAlbum();
  await act(async () => fireEvent.error(audio));
  expect(frame().src).toContain(`track=${first.id}`);
});

test("songs only for buyers appear with the password", async () => {
  const open = async () => {
    const view = render(
      <PasswordProvider>
        <AudioPlayerProvider>
          <HoneyPod isOpen onClose={() => {}} />
        </AudioPlayerProvider>
      </PasswordProvider>
    );
    await click(/^Albums/);
    return view;
  };
  const { unmount } = await open();
  expect(screen.queryByText("Nocturnal rituals, Vol II")).toBeNull();
  unmount();
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  await open();
  expect(screen.getByText("Nocturnal rituals, Vol II")).toBeTruthy();
});

test("an expired link is renewed and the song continues where it was", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  const { audio, frame } = await openFirstAlbum();
  axios.get.mockResolvedValueOnce({ data: { url: "https://r2.test/renewed" } });
  audio.currentTime = 90;
  await act(async () => fireEvent.error(audio));
  expect(audio.src).toBe("https://r2.test/renewed");
  audio.currentTime = 0;
  await act(async () => fireEvent.loadedMetadata(audio));
  expect(audio.currentTime).toBe(90);

  // If the new link does not work either, it does not insist
  await act(async () => fireEvent.error(audio));
  expect(frame().src).toContain(`track=${first.id}`);
});

test("says so when the server has closed the music", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  axios.get.mockRejectedValueOnce({ response: { status: 429, data: { code: "music-closed" } } });
  const { frame } = await openFirstAlbum();
  expect(screen.getByRole("alert").textContent).toContain("MUSIC_APPROVAL");
  expect(frame()).toBeNull();
});
