import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import cart from "./cartSlice";

// Combined once here because Redux uses a random value to do it, which Next.js doesn't allow while prerendering.
const rootReducer = combineReducers({ cart });

export const makeStore = () => configureStore({ reducer: rootReducer });

export type AppStore = ReturnType<typeof makeStore>;
export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector = useSelector.withTypes<ReturnType<AppStore["getState"]>>();
