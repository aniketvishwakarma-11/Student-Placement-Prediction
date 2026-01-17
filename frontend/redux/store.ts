import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
// import profileReducer from "./slices/profileSlice";
// import predictionReducer from "./slices/predictionSlice";
// import biReducer from "./slices/biSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    // profile: profileReducer,
    // prediction: predictionReducer,
    // bi: biReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
