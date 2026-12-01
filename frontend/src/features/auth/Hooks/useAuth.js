import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as authApi from "../API/authApi.js";
import { clearSession, setAuthLoading, setSession } from "../State/authSlice.js";

function getErrorMessage(error) {
  const fieldError = error.response?.data?.errors?.[0]?.message;
  if (fieldError) return fieldError;
  if (error.response?.status >= 500 || !error.response) {
    return "We couldn't connect to Mantyra AI. Please try again shortly.";
  }
  return error.response?.data?.message ?? "Something went wrong. Please try again.";
}

/**
 * Provides authentication state and actions to the auth UI.
 * @returns {{ user: object | null, status: string, error: string, signIn: Function, signUp: Function, signOut: Function, restoreSession: Function }}
 */
export function useAuth() {
  const dispatch = useDispatch();
  const { user, accessToken, status } = useSelector((state) => state.auth);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const restoreSession = useCallback(async () => {
    dispatch(setAuthLoading());
    try {
      dispatch(setSession(await authApi.refreshSession()));
    } catch (requestError) {
      dispatch(clearSession());
      if (requestError.response?.status !== 401) {
        setError(getErrorMessage(requestError));
      }
    }
  }, [dispatch]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const signIn = useCallback(async (credentials) => {
    setError("");
    setSubmitting(true);
    try {
      dispatch(setSession(await authApi.login(credentials)));
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [dispatch]);

  const signUp = useCallback(async (details) => {
    setError("");
    setSubmitting(true);
    try {
      dispatch(setSession(await authApi.register(details)));
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [dispatch]);

  const signOut = useCallback(async () => {
    setError("");
    setSubmitting(true);
    try {
      await authApi.logout();
      dispatch(clearSession());
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }, [dispatch]);

  return { user, accessToken, status, error, submitting, signIn, signUp, signOut, restoreSession };
}
