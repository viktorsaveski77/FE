import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

interface Question {
  questionTitle: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correctAnswer: string;
}

interface Quiz {
  id: number;
  title: string;
  category: string;
  questions: Question[];
}

const CreateQuiz: React.FC = () => {
  const [category, setCategory] = useState("");
  const [numQuestions, setNumQuestions] = useState(1);
  const [difficultyLevel, setDifficultyLevel] = useState("EASY");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await axios.post<Quiz>(
        "http://localhost:8080/quiz/create",
        {
          category,
          numQ: numQuestions,
          title: `Quiz on ${category}`,
          quizDifficultyLevel: difficultyLevel,
        }
      );

      setQuiz(response.data);
      setMessage("Quiz created successfully!");

      // Navigate to /quizzes after successful quiz creation
      navigate("/quizzes");
    } catch (error) {
      console.error("Error creating quiz:", error);
      setMessage("Failed to create quiz.");
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">Create a Quiz</h2>
      {message && <div className="alert alert-info">{message}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Category:</label>
          <input
            type="text"
            className="form-control"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Number of Questions:</label>
          <input
            type="number"
            className="form-control"
            min="1"
            max="10"
            value={numQuestions}
            onChange={(e) => setNumQuestions(Number(e.target.value))}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Difficulty Level:</label>
          <select
            className="form-control"
            value={difficultyLevel}
            onChange={(e) => setDifficultyLevel(e.target.value)}
            required
          >
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
        </div>

        <div className="d-flex justify-content-between">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/")}
          >
            ← Back
          </button>
          <button type="submit" className="btn btn-primary">
            Create Quiz
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateQuiz;
