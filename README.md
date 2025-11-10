# React JS Learning Portal

A modern React JS front-end for a course/assignment/learning system, with integrated authentication, user progress tracking, backend API integration, and Google Sign-In.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 14.x (recommend latest LTS)
- **npm** or **yarn**
- Your backend (API server, .NET Core, etc.) running and accessible
- SQL or any database for the backend

---

### Installation

1. **Clone the repository:**
git clone https://bitbucket.org/dotnetreact/lmsreact/src/main/
cd your-repo-folder


2. **Install dependencies:**

``` 
npm install
or
yarn install
```

---

### Environment Setup

1. **Create a `.env` or modify `config.js`:**
```
REACT_APP_API_BASE_URL=http://localhost:5000
REACT_APP_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```
Update your config file or use `.env` as needed.  
If you use `config.js`, check for:
```
export const API_BASE_URL = "http://localhost:5000";
export const GOOGLE_CLIENT_ID = "your-google-client-id";
```


2. **Backend must match frontend origins for CORS (see backend README).**

---

### Running the App
```
npm run dev

or
yarn run dev
```

Navigate to [http://localhost:3000](http://localhost:3000)

---

## 🔑 Authentication Setup

- **Local Login:** Username/password form connects to `/api/Auth/login`
- **Google Sign-In:** Uses Google’s OAuth client. You must set up your client ID in Google Cloud Console and match it in the config.
- **Tokens** are stored in localStorage for each session.

---

## 🛠 Project Structure

- `/src/components` — Reusable UI and page components
- `/src/pages` — Main page views (dashboard, login, etc.)
- `/src/context/AuthContext.js` — Authentication and user context logic
- `/src/config.js` or `/src/.env` — API and secrets
- `/assets` — Images and static files

---

## 📦 API Integration

- All API calls use `API_BASE_URL` from config.
- Attach `Authorization: Bearer <token>` header from localStorage to protected routes.
- Example:
```
axios.get(url, { headers: { Authorization: Bearer ${token} } });
```

---

## 🎓 Usage Guide

1. **Login/Register:**  
 - Enter your username and password on the login form
 - Or sign in using Google

2. **Dashboard:**  
 - View your courses, assignments, and progress
 - Attempt tests and view attempts per course

3. **Progress Tracking:**  
 - Progress for modules and courses is updated automatically based on backend API responses.

---

## 💡 Development

- Code is written in **TypeScript** 
- Uses **React Router v6** for navigation
- **Axios** is used for API requests
- **TailwindCSS** (update for your style system)

---

## 🏆 Contributing

Pull requests are welcome!  
Please open an issue or reach out for major feature/design suggestions.

---

## 🪲 Troubleshooting

- API not found errors: check your `API_BASE_URL` and backend server
- Google OAuth not working: check Client ID in Google Console and config
- Token/auth issues: clear `localStorage` and re-login

---

## 📄 License

MIT (Or your license here)

