import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";

export const fetchWithTimeout = async (
  url: string,
  config?: AxiosRequestConfig,
  timeout = 5000
): Promise<AxiosResponse> => {
  try {
    return await axios({
      url,
      ...config,
      timeout: timeout,
    });
  } catch (error) {
    if (axios.isCancel(error)) {
      throw new Error("Request timed out");
    }
    throw error;
  }
};
