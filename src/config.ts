

// export const API_CONFIG = {
//   BASE_URL: 'https://localhost:7152',
//   ENDPOINTS: {
//     AUTH: '/api/auth',
//     TESTS: '/api/tests',
//   }
// };
// export const buildApiUrl = (endpoint: string) => `${API_CONFIG.BASE_URL}${endpoint}`;


export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;