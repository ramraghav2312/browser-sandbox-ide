import axios from 'axios';

const API_URL = 'http://localhost:5000/api/files';

export const getFiles = () => axios.get(API_URL);
export const createFile = (data) => axios.post(API_URL, data);
export const updateFile = (data) => axios.put(API_URL, data);
export const deleteFile = (path) => axios.delete(API_URL, { data: { path } });