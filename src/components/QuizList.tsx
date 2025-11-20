import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import "./QuizList.css";

interface Quiz {
  id: number;
  title: string;
  quizDifficultyLevel: string;
}

interface DecodedToken {
  sub: string;
  roles?: string;
  exp: number;
  iat: number;
  role?: string;
}

const QuizList: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [quizToDelete, setQuizToDelete] = useState<number | null>(null);
  const [isProfessor, setIsProfessor] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  // Function to get difficulty level color
  const getDifficultyColor = (level: string) => {
    switch (level?.toUpperCase()) {
      case "EASY":
        return "#28a745";
      case "MEDIUM":
        return "#ffc107";
      case "HARD":
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  // Function to format difficulty level for display
  const formatDifficultyLevel = (level: string) => {
    if (!level) return "Easy";
    return level.charAt(0).toUpperCase() + level.slice(1).toLowerCase();
  };

  useEffect(() => {
    const token = localStorage.getItem("jwtToken");
    console.log("Token from localStorage:", token);

    if (token) {
      setIsAuthenticated(true);
      try {
        const decodedToken: DecodedToken = jwtDecode(token);
        console.log("Decoded token:", decodedToken);

        // Check for roles in both possible formats
        if (
          (decodedToken.roles &&
            decodedToken.roles.includes("ROLE_PROFESSOR")) ||
          (decodedToken.roles && decodedToken.roles.includes("PROFESSOR")) ||
          decodedToken.role === "PROFESSOR"
        ) {
          console.log("User is a professor");
          setIsProfessor(true);
        } else {
          console.log(
            "User is not a professor - Role data:",
            decodedToken.roles || decodedToken.role || "No role field found"
          );
          setIsProfessor(false);
        }

        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    } else {
      setIsAuthenticated(false);
    }

    // Fetch quizzes
    axios
      .get("http://localhost:8080/quiz/all")
      .then((response) => {
        // Use the actual difficulty level from backend
        setQuizzes(response.data);
      })
      .catch((error) => console.error("Error fetching quizzes:", error));
  }, []);

  const confirmDelete = (id: number) => {
    setQuizToDelete(id);
  };

  const handleDelete = () => {
    if (quizToDelete !== null) {
      axios
        .delete(`http://localhost:8080/quiz/delete/${quizToDelete}`)
        .then(() => {
          setQuizzes(quizzes.filter((q) => q.id !== quizToDelete));
          setQuizToDelete(null);
        })
        .catch((error) => console.error("Error deleting quiz:", error));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("userRoles");
    delete axios.defaults.headers.common["Authorization"];
    setIsAuthenticated(false);
    setIsProfessor(false);
    navigate("/login");
  };

  const goToCreateQuiz = () => {
    console.log("Navigating to create quiz, isProfessor:", isProfessor);
    navigate("/create-quiz");
  };

  const goToCreateQuestion = () => {
    console.log("Navigating to create question, isProfessor:", isProfessor);
    navigate("/question/create");
  };

  return (
    <div className="quiz-list-container">
      <div className="header-section">
        <h2 id="titleQuizList">Available Quizzes</h2>
        <div className="button-container">
          {isAuthenticated && (
            <button className="btn btn-danger me-2" onClick={handleLogout}>
              Logout
            </button>
          )}

          {isProfessor && (
            <>
              <button className="btn btn-success me-2" onClick={goToCreateQuiz}>
                + Create Quiz
              </button>
              <button className="btn btn-primary" onClick={goToCreateQuestion}>
                + Create Question
              </button>
            </>
          )}
        </div>
      </div>

      <div className="quiz-cards-container">
        {quizzes.map((quiz) => (
          <div key={quiz.id} className="quiz-card">
            <div className="quiz-card-content">
              <div className="quiz-header">
                <h3 className="quiz-title">{quiz.title}</h3>
                <div
                  className="difficulty-badge"
                  style={{
                    backgroundColor: getDifficultyColor(
                      quiz.quizDifficultyLevel
                    ),
                  }}
                >
                  {formatDifficultyLevel(quiz.quizDifficultyLevel)}
                </div>
              </div>
              <div className="quiz-card-actions">
                <button
                  className="btn btn-primary quiz-take-btn"
                  onClick={() => navigate(`/quiz/${quiz.id}`)}
                >
                  Take Quiz
                </button>
                {isProfessor && (
                  <button
                    className="btn btn-danger quiz-delete-btn"
                    onClick={() => confirmDelete(quiz.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {quizToDelete !== null && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h4>Are you sure you want to delete this quiz?</h4>
            <div className="modal-buttons">
              <button
                className="btn btn-secondary"
                onClick={() => setQuizToDelete(null)}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDelete}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizList;
