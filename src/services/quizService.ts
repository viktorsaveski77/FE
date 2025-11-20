import axios from "axios";

const API_URL = "http://localhost:8080/quiz"; // Base URL for your Spring Boot backend

export const fetchQuizQuestions = async (quizId: number) => {
  try {
    const response = await axios.get(`${API_URL}/get/${quizId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching quiz questions:", error);
    throw error;
  }
};
