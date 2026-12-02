import { apiClient } from "@/lib/api-client";

export type Vehicle = {
  id: string;
  title: string;
  description: string | null;
  alias: string;
  price: string;
  images: string[];
  videos: string[];
  createdAt: string;
  updatedAt: string;
};

export type VehicleInput = {
  title: string;
  description?: string | null;
  alias: string;
  price: number | string;
  images?: string[];
  videos?: string[];
};

export const listVehicles = async (): Promise<Vehicle[]> => {
  const { data } = await apiClient.get<Vehicle[]>("/vehicles");
  return data;
};

export const getVehicle = async (id: string): Promise<Vehicle> => {
  const { data } = await apiClient.get<Vehicle>(`/vehicles/${id}`);
  return data;
};

export const createVehicle = async (
  input: VehicleInput,
): Promise<Vehicle> => {
  const { data } = await apiClient.post<Vehicle>("/vehicles", input);
  return data;
};

export const updateVehicle = async (
  id: string,
  input: VehicleInput,
): Promise<Vehicle> => {
  const { data } = await apiClient.put<Vehicle>(`/vehicles/${id}`, input);
  return data;
};

export const deleteVehicle = async (id: string): Promise<void> => {
  await apiClient.delete(`/vehicles/${id}`);
};
