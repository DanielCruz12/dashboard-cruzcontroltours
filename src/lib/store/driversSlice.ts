import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  createDriver as apiCreateDriver,
  deleteDriver as apiDeleteDriver,
  listDrivers as apiListDrivers,
  updateDriver as apiUpdateDriver,
  type Driver,
  type DriverInput,
} from "@/services/driver-service";
import { toErrorMessage } from "@/lib/api-client";
import type { RequestStatus } from "./customersSlice";

export type DriversState = {
  items: Driver[];
  listStatus: RequestStatus;
  listError: string | null;
  saveStatus: RequestStatus;
  saveError: string | null;
};

const initialState: DriversState = {
  items: [],
  listStatus: "idle",
  listError: null,
  saveStatus: "idle",
  saveError: null,
};

export const fetchDrivers = createAsyncThunk<
  Driver[],
  void,
  { rejectValue: string }
>("drivers/fetchAll", async (_, { rejectWithValue }) => {
  try {
    return await apiListDrivers();
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const createDriver = createAsyncThunk<
  Driver,
  DriverInput,
  { rejectValue: string }
>("drivers/create", async (input, { rejectWithValue }) => {
  try {
    return await apiCreateDriver(input);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const updateDriver = createAsyncThunk<
  Driver,
  { id: string; input: DriverInput },
  { rejectValue: string }
>("drivers/update", async ({ id, input }, { rejectWithValue }) => {
  try {
    return await apiUpdateDriver(id, input);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const removeDriver = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("drivers/remove", async (id, { rejectWithValue }) => {
  try {
    await apiDeleteDriver(id);
    return id;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

const driversSlice = createSlice({
  name: "drivers",
  initialState,
  reducers: {
    resetSave(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDrivers.pending, (state) => {
        state.listStatus = "loading";
        state.listError = null;
      })
      .addCase(fetchDrivers.fulfilled, (state, action) => {
        state.listStatus = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchDrivers.rejected, (state, action) => {
        state.listStatus = "failed";
        state.listError =
          action.payload ?? "No se pudieron cargar los conductores.";
      })
      .addCase(createDriver.pending, (state) => {
        state.saveStatus = "loading";
        state.saveError = null;
      })
      .addCase(createDriver.fulfilled, (state, action) => {
        state.saveStatus = "succeeded";
        state.items.unshift(action.payload);
      })
      .addCase(createDriver.rejected, (state, action) => {
        state.saveStatus = "failed";
        state.saveError = action.payload ?? "No se pudo guardar el conductor.";
      })
      .addCase(updateDriver.pending, (state) => {
        state.saveStatus = "loading";
        state.saveError = null;
      })
      .addCase(updateDriver.fulfilled, (state, action) => {
        state.saveStatus = "succeeded";
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(updateDriver.rejected, (state, action) => {
        state.saveStatus = "failed";
        state.saveError = action.payload ?? "No se pudo guardar el conductor.";
      })
      .addCase(removeDriver.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      });
  },
});

export const { resetSave } = driversSlice.actions;
export default driversSlice.reducer;
