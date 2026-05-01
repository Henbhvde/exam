/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useEffect, useMemo, useReducer } from "react";
import api from "../api/axios";

export const AuthContext = createContext(null);

const savedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("lms_user"));
  } catch {
    return null;
  }
};

const initialState = {
  user: savedUser(),
  loading: false,
  error: "",
};

function authReducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, loading: true, error: "" };
    case "success":
      return { user: action.payload, loading: false, error: "" };
    case "error":
      return { ...state, loading: false, error: action.payload };
    case "logout":
      return { user: null, loading: false, error: "" };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    if (state.user) {
      localStorage.setItem("lms_user", JSON.stringify(state.user));
    } else {
      localStorage.removeItem("lms_user");
    }
  }, [state.user]);

  const login = useCallback(async ({ email, password }) => {
    dispatch({ type: "loading" });
    try {
      const { data } = await api.get("/users", {
        params: { email, password, active: true },
      });
      if (!data.length) {
        throw new Error("Имэйл эсвэл нууц үг буруу байна.");
      }
      dispatch({ type: "success", payload: data[0] });
      return data[0];
    } catch (error) {
      dispatch({ type: "error", payload: error.message });
      throw error;
    }
  }, []);

  const register = useCallback(async ({ name, email, password, role }) => {
    dispatch({ type: "loading" });
    try {
      const { data: existing } = await api.get("/users", { params: { email } });
      if (existing.length) {
        throw new Error("Энэ имэйл бүртгэлтэй байна.");
      }

      const { data: user } = await api.post("/users", {
        name,
        email,
        password,
        role,
        active: true,
      });
      dispatch({ type: "success", payload: user });
      return user;
    } catch (error) {
      dispatch({ type: "error", payload: error.message });
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    dispatch({ type: "logout" });
  }, []);

  const value = useMemo(
    () => ({ ...state, login, register, logout }),
    [state, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
