import { apiClient } from "@/lib/api-client";

export type Driver = {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type DriverInput = {
  name: string;
  description?: string | null;
  active?: boolean;
};

export const listDrivers = async (): Promise<Driver[]> => {
  const { data } = await apiClient.get<Driver[]>("/drivers");
  return data;
};

export const getDriver = async (id: string): Promise<Driver> => {
  const { data } = await apiClient.get<Driver>(`/drivers/${id}`);
  return data;
};

export const createDriver = async (input: DriverInput): Promise<Driver> => {
  const { data } = await apiClient.post<Driver>("/drivers", input);
  return data;
};

export const updateDriver = async (
  id: string,
  input: DriverInput,
): Promise<Driver> => {
  const { data } = await apiClient.put<Driver>(`/drivers/${id}`, input);
  return data;
};

export const deleteDriver = async (id: string): Promise<void> => {
  await apiClient.delete(`/drivers/${id}`);
};
