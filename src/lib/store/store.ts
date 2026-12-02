import { configureStore } from "@reduxjs/toolkit";
import bookingsReducer from "./bookingsSlice";
import categoriesReducer from "./categoriesSlice";
import customersReducer from "./customersSlice";
import driversReducer from "./driversSlice";
import faqsReducer from "./faqsSlice";
import postsReducer from "./postsSlice";
import protocolsReducer from "./protocolsSlice";
import rentalsReducer from "./rentalsSlice";
import reviewFormsReducer from "./reviewFormsSlice";
import toursReducer from "./toursSlice";
import usersReducer from "./usersSlice";
import vehiclesReducer from "./vehiclesSlice";

export const store = configureStore({
  reducer: {
    bookings: bookingsReducer,
    categories: categoriesReducer,
    customers: customersReducer,
    drivers: driversReducer,
    faqs: faqsReducer,
    posts: postsReducer,
    protocols: protocolsReducer,
    rentals: rentalsReducer,
    reviewForms: reviewFormsReducer,
    tours: toursReducer,
    users: usersReducer,
    vehicles: vehiclesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;
