export const imageSrc = (url) => /^https?:\/\//.test(url) ? url : `${import.meta.env.VITE_BACKEND_URL}${url}`;
