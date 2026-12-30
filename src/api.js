import axios from "axios";

export const API_URL =
  process.env.REACT_APP_API_URL || "https://my-backend-1-y6yu.onrender.com";

const STORAGE_KEY = "acorn-session";

const readSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return session?.expiresAt > Date.now() ? session : null;
  } catch {
    return null;
  }
};

let session = readSession();
let askForPassword = null;

export const getSession = () => (session?.expiresAt > Date.now() ? session : null);

export const setSession = (next) => {
  session = next;
  try {
    if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Without storage the session lasts until the page is reloaded
  }
};

// Called when the server wants the password. Resolves once it was entered.
export const onPasswordNeeded = (handler) => {
  askForPassword = handler;
};

export const login = async (password) => {
  const { data } = await axios.post(`${API_URL}/login`, { password });
  setSession(data);
  return data;
};

const isApiCall = (config) => config?.url?.startsWith(`${API_URL}/`);

axios.interceptors.request.use((config) => {
  const current = getSession();
  if (isApiCall(config) && current) {
    config.headers.Authorization = `Bearer ${current.token}`;
  }
  return config;
});

axios.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  if (response?.status !== 401 || !isApiCall(config) || config.retried || !askForPassword) {
    throw error;
  }
  // The hour is over: ask again and repeat what was being saved
  await askForPassword();
  return axios({ ...config, retried: true });
});
