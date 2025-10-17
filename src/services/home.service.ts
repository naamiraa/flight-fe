import axios from "axios";
import type { HomeResponse } from "@/interfaces/home.interface";
import type { CommonResponseInterface } from "@/interfaces/common.response.interface";

const BASE_URL = import.meta.env.VITE_API_URL;
export async function getDashboardData(): Promise<HomeResponse> {
  const response = await axios.get<CommonResponseInterface<HomeResponse>>(BASE_URL);
  return response.data.data;
}
