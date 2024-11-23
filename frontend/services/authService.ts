import { api } from '@/constants/apiLinks';
import Axios from 'axios';

export const login = async (studentID: string, password: string) => {
  try {
    const response = await Axios.post(`${api}/students/login`, {
      student_id: studentID,
      password: password,
    });
    return response.data;
  } catch (error: any) {
    console.error('Login error:', error.message);
    throw new Error('An error occurred while logging in.');
  }
};