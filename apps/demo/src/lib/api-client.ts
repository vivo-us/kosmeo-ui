import { toast } from "react-toastify";
import { env } from "@/config/env";
import axios from "axios";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Set `false` when the caller shows the error where the user is working. */
    toastErrors?: boolean;
  }
}

// Request functions unwrap `response.data` themselves rather than through an
// interceptor: useInfiniteCursor takes this instance and reads `.data` too.
export const api = axios.create({ baseURL: env.API_URL });

export const getErrorMessage = (error: Error): string =>
  (axios.isAxiosError<{ message?: string }>(error) &&
    error.response?.data?.message) ||
  error.message;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // react-query aborts requests nobody needs any more, as on leaving a page.
    if (axios.isCancel(error)) return Promise.reject(error);
    if (error.config?.toastErrors !== false) {
      const message = getErrorMessage(error);
      toast.error(message, { toastId: message });
    }
    return Promise.reject(error);
  }
);
