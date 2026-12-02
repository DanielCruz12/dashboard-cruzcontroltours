import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  createVehicle as apiCreateVehicle,
  deleteVehicle as apiDeleteVehicle,
  listVehicles as apiListVehicles,
  updateVehicle as apiUpdateVehicle,
  type Vehicle,
  type VehicleInput,
} from "@/services/vehicle-service";
import { toErrorMessage } from "@/lib/api-client";
import type { RequestStatus } from "./customersSlice";

export type VehiclesState = {
  items: Vehicle[];
  listStatus: RequestStatus;
  listError: string | null;
  saveStatus: RequestStatus;
  saveError: string | null;
};

const initialState: VehiclesState = {
  items: [],
  listStatus: "idle",
  listError: null,
  saveStatus: "idle",
  saveError: null,
};

export const fetchVehicles = createAsyncThunk<
  Vehicle[],
  void,
  { rejectValue: string }
>("vehicles/fetchAll", async (_, { rejectWithValue }) => {
  try {
    return await apiListVehicles();
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const createVehicle = createAsyncThunk<
  Vehicle,
  VehicleInput,
  { rejectValue: string }
>("vehicles/create", async (input, { rejectWithValue }) => {
  try {
    return await apiCreateVehicle(input);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const updateVehicle = createAsyncThunk<
  Vehicle,
  { id: string; input: VehicleInput },
  { rejectValue: string }
>("vehicles/update", async ({ id, input }, { rejectWithValue }) => {
  try {
    return await apiUpdateVehicle(id, input);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const removeVehicle = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("vehicles/remove", async (id, { rejectWithValue }) => {
  try {
    await apiDeleteVehicle(id);
    return id;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

const vehiclesSlice = createSlice({
  name: "vehicles",
  initialState,
  reducers: {
    resetSave(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVehicles.pending, (state) => {
        state.listStatus = "loading";
        state.listError = null;
      })
      .addCase(fetchVehicles.fulfilled, (state, action) => {
        state.listStatus = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchVehicles.rejected, (state, action) => {
        state.listStatus = "failed";
        state.listError =
          action.payload ?? "No se pudieron cargar los vehículos.";
      })
      .addCase(createVehicle.pending, (state) => {
        state.saveStatus = "loading";
        state.saveError = null;
      })
      .addCase(createVehicle.fulfilled, (state, action) => {
        state.saveStatus = "succeeded";
        state.items.unshift(action.payload);
      })
      .addCase(createVehicle.rejected, (state, action) => {
        state.saveStatus = "failed";
        state.saveError = action.payload ?? "No se pudo guardar el vehículo.";
      })
      .addCase(updateVehicle.pending, (state) => {
        state.saveStatus = "loading";
        state.saveError = null;
      })
      .addCase(updateVehicle.fulfilled, (state, action) => {
        state.saveStatus = "succeeded";
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(updateVehicle.rejected, (state, action) => {
        state.saveStatus = "failed";
        state.saveError = action.payload ?? "No se pudo guardar el vehículo.";
      })
      .addCase(removeVehicle.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      });
  },
});

export const { resetSave } = vehiclesSlice.actions;
export default vehiclesSlice.reducer;
