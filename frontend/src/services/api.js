import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

// User APIs
export const createUser = async (userData) => {
  const response = await api.post('/users/create', userData);
  return response.data;
};

export const getUser = async (userId) => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

// Sorting APIs
export const getSortingQuestions = async () => {
  const response = await api.get('/sorting/questions');
  return response.data;
};

export const completeSorting = async (userId, house, scores) => {
  const response = await api.post('/users/complete-sorting', {
    userId,
    house,
    scores,
  });
  return response.data;
};

// Wand APIs
export const generateWand = async (userId) => {
  const response = await api.get(`/wand/generate/${userId}`);
  return response.data;
};

export const completeWand = async (userId, wand) => {
  const response = await api.post('/users/complete-wand', {
    userId,
    wand,
  });
  return response.data;
};

// Class APIs
export const getClassQuestions = async (className) => {
  const response = await api.get(`/classes/questions/${className}`);
  return response.data;
};

export const completeClass = async (userId, className, score) => {
  const response = await api.post('/classes/complete', {
    userId,
    className,
    score,
    maxScore: 5,
  });
  return response.data;
};

// Card APIs
export const buyCardPack = async (userId, packType) => {
  const response = await api.post('/cards/buy', {
    userId,
    packType,
  });
  return response.data;
};

export const getCardCollection = async (userId) => {
  const response = await api.get(`/cards/collection/${userId}`);
  return response.data;
};

export const getAllCards = async () => {
  const response = await api.get('/cards/all');
  return response.data;
};

// Leaderboard APIs
export const getHouseLeaderboard = async () => {
  const response = await api.get('/leaderboard/houses');
  return response.data;
};

export const getStudentLeaderboard = async (limit = 100) => {
  const response = await api.get(`/leaderboard/students?limit=${limit}`);
  return response.data;
};

export default api;
