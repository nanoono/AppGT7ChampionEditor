import { AppData, Driver, Track, Championship } from '../types';

const STORAGE_KEY = 'gt7_manager_data_v1';

const INITIAL_DATA: AppData = {
  drivers: [],
  tracks: [],
  championships: [],
};

export const loadData = (): AppData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : INITIAL_DATA;
  } catch (error) {
    console.error("Error loading data", error);
    return INITIAL_DATA;
  }
};

export const saveData = (data: AppData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving data", error);
  }
};

export const generateId = () => Math.random().toString(36).substr(2, 9);