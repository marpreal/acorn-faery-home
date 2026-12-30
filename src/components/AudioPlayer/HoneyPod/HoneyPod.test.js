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

const [first, second] = albums[0].tracks;
const click = (name) => act(async () => fireEvent.click(screen.getByRole("button", { name })));

const openFirstAlbum = async (from) => {
  const { container } = render(
    <PasswordProvider>
      <AudioPlayerProvider>
        <HoneyPod isOpen onClose={() => {}} />
      </AudioPlayerProvider>
    </PasswordProvider>
  );
  await click(from);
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

test("the songs of Bandcamp play there, also with the password", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  const { frame } = await openFirstAlbum(/^On Bandcamp/);
  expect(frame().src).toContain(`track=${first.id}`);
  await click("Next song");
  expect(frame().src).toContain(`track=${second.id}`);
  expect(axios.get).not.toHaveBeenCalled();
});

test("the play buttons never leave a song of Bandcamp for a house one", async () => {
  const { audio, frame } = await openFirstAlbum(/^On Bandcamp/);
  await click("Menu");
  await click("Show the Bandcamp player");
  expect(frame().src).toContain(`track=${first.id}`);
  expect(audio.play).not.toHaveBeenCalled();
});

test("with the password private songs play in the jar, one after another", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  const { audio, frame } = await openFirstAlbum(/^In my jar/);
  expect(frame()).toBeNull();
  expect(audio.src).toBe(`https://r2.test/${first.id}`);

  await act(async () => fireEvent.ended(audio));
  expect(audio.src).toBe(`https://r2.test/${second.id}`);

  // The third one was not uploaded, so it is not in the jar
  await click("Next song");
  expect(audio.src).toBe(`https://r2.test/${first.id}`);
});

test("a private song that fails says so and offers Bandcamp", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  const { audio, frame } = await openFirstAlbum(/^In my jar/);
  await act(async () => fireEvent.error(audio));
  expect(screen.getByRole("alert").textContent).toContain("stuck");
  expect(frame()).toBeNull();
  await click("Listen on Bandcamp");
  expect(frame().src).toContain(`track=${first.id}`);
});

test("when the hour ends it asks for the password instead of changing player", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  const { audio, frame } = await openFirstAlbum(/^In my jar/);
  axios.get.mockRejectedValueOnce({ response: { status: 401, data: {} } });
  await act(async () => fireEvent.ended(audio));
  expect(screen.getByRole("button", { name: "Unlock" })).toBeTruthy();
  expect(frame()).toBeNull();
});

test("without the password the jar only has the house songs", async () => {
  render(
    <PasswordProvider>
      <AudioPlayerProvider>
        <HoneyPod isOpen onClose={() => {}} />
      </AudioPlayerProvider>
    </PasswordProvider>
  );
  await click(/^In my jar/);
  expect(screen.getByRole("button", { name: /^House songs/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /^Unlock my albums/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: /^Albums/ })).toBeNull();
});

test("an expired link is renewed and the song continues where it was", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  const { audio, frame } = await openFirstAlbum(/^In my jar/);
  axios.get.mockResolvedValueOnce({ data: { url: "https://r2.test/renewed" } });
  audio.currentTime = 90;
  await act(async () => fireEvent.error(audio));
  expect(audio.src).toBe("https://r2.test/renewed");
  audio.currentTime = 0;
  await act(async () => fireEvent.loadedMetadata(audio));
  expect(audio.currentTime).toBe(90);

  // If the new link does not work either, it does not insist
  await act(async () => fireEvent.error(audio));
  expect(screen.getByRole("alert").textContent).toContain("stuck");
  expect(frame()).toBeNull();
  await click("Listen on Bandcamp");
  expect(frame().src).toContain(`track=${first.id}`);
});

test("says so when the server has closed the music", async () => {
  setSession({ token: "t", expiresAt: Date.now() + 60000 });
  axios.get.mockRejectedValueOnce({ response: { status: 429, data: { code: "music-closed" } } });
  const { frame } = await openFirstAlbum(/^In my jar/);
  expect(screen.getByRole("alert").textContent).toContain("MUSIC_APPROVAL");
  expect(frame()).toBeNull();
});
